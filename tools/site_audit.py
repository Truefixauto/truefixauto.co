#!/usr/bin/env python3
"""Read-only audit of truefixauto.co.

Never submits a form, never changes DNS, and never writes the site.
Writes a URL inventory and a JSON report under --out.

Example:
  python3 tools/site_audit.py --base http://127.0.0.1:8771 --out /tmp/tfa-audit/staged
  python3 tools/site_audit.py --base https://truefixauto.co --resolve 185.199.108.153 --out /tmp/tfa-audit/live
"""
from __future__ import annotations

import argparse
import json
import os
import re
import socket
import ssl
import subprocess
import sys
import time
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse, urldefrag

EXPECTED = {
    "name": "TrueFix Auto",
    "street": "3826 E Pikes Peak Ave",
    "city": "Colorado Springs",
    "region": "CO",
    "postal": "80909",
    "phone_text": "(719) 877-3191",
    "tel": "tel:+17198773191",
    "email": "service@truefixauto.co",
    "mailto": "mailto:service@truefixauto.co",
    "hours": "Monday to Saturday, 9:00 AM to 5:00 PM. Sunday closed.",
}
SOCIAL = [
    "https://www.instagram.com/truefixauto_",
    "https://www.facebook.com/Truefixauto/",
    "https://www.tiktok.com/@truefixauto_",
    "https://www.youtube.com/@TrueFix_Auto",
    "https://www.linkedin.com/company/truefix-auto",
]
PLACEHOLDER = re.compile(
    r"lorem ipsum|\bTODO\b|\bTBD\b|\bXXX\b|example\.com|\b555-|coming soon|\{\{",
    re.I,
)
ONGOING = re.compile(r"\bOngoing\.", re.I)
ASSET_ATTRS = ("href", "src")


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.assets = []
        self.ids = set()
        self.h1 = []
        self.title = []
        self.metas = []
        self.links_rel = []
        self.forms = []
        self.imgs = []
        self.visible = []
        self.jsonld = []
        self._skip = 0
        self._capture = None
        self._buf = []
        self._form = None
        self._label = None

    def handle_starttag(self, tag, attrs):
        a = {k: (v or "") for k, v in attrs}
        if a.get("id"):
            self.ids.add(a["id"])
        if tag in ("script", "style"):
            self._skip += 1
            if tag == "script" and "ld+json" in a.get("type", ""):
                self._capture = "json"
                self._buf = []
            return
        if self._skip:
            return
        if tag == "title":
            self._capture = "title"
            self._buf = []
        elif tag in ("h1", "p", "li", "button", "a", "label", "summary"):
            self._capture = tag
            self._buf = []
        if tag == "a":
            href = a.get("href", "")
            self.links.append(href)
            if href:
                self.assets.append(href)
        if tag in ("img", "script", "iframe", "source"):
            if a.get("src"):
                self.assets.append(a["src"])
            if tag == "img":
                self.imgs.append({"src": a.get("src", ""), "alt": a.get("alt"), "w": a.get("width"), "h": a.get("height")})
        if tag == "link":
            self.links_rel.append(a)
            href = a.get("href", "")
            if href and a.get("rel", "").lower() in ("stylesheet", "icon", "preload", "apple-touch-icon"):
                self.assets.append(href)
        if tag == "meta":
            self.metas.append(a)
        if tag == "form":
            self._form = {"action": a.get("action", ""), "method": (a.get("method") or "get").lower(), "fields": [], "enctype": a.get("enctype", "")}
            self.forms.append(self._form)
        if tag in ("input", "textarea", "select") and self._form is not None:
            self._form["fields"].append({"name": a.get("name", ""), "type": a.get("type", "text"), "id": a.get("id", ""), "required": "required" in a})
        if tag == "label" and self._form is not None:
            self._label = True
        if a.get("name") and tag == "a":
            self.ids.add(a["name"])

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self._skip:
            self._skip -= 1
            if tag == "script" and self._capture == "json":
                self.jsonld.append("".join(self._buf))
                self._capture = None
            return
        if self._skip:
            return
        if self._capture == "title" and tag == "title":
            self.title.append("".join(self._buf).strip())
            self._capture = None
        elif self._capture == "h1" and tag == "h1":
            self.h1.append(re.sub(r"\s+", " ", "".join(self._buf)).strip())
            self._capture = None
        elif self._capture in ("p", "li", "button", "a", "label", "summary") and tag == self._capture:
            text = re.sub(r"\s+", " ", "".join(self._buf)).strip()
            if text:
                self.visible.append(text)
                if tag == "label" and self._form is not None and self._form["fields"]:
                    self._form["fields"][-1]["label"] = text
            self._capture = None

    def handle_data(self, data):
        if self._capture:
            self._buf.append(data)
        elif not self._skip and data.strip():
            self.visible.append(re.sub(r"\s+", " ", data).strip())


def classify(url: str) -> str:
    path = urlparse(url).path or "/"
    if path in ("/en/", "/en/index.html", "/en/contact/", "/en/contact/index.html",
                "/es/", "/es/index.html", "/es/contact/", "/es/contact/index.html"):
        return "redirect-stub"
    return "page"


class Fetcher:
    def __init__(self, base: str, resolve_ip: str | None, timeout: float = 20):
        self.base = base.rstrip("/")
        self.host = urlparse(self.base).hostname or ""
        self.scheme = urlparse(self.base).scheme
        self.port = urlparse(self.base).port
        self.resolve_ip = resolve_ip
        self.timeout = timeout

    def _connect(self):
        import http.client
        if self.scheme == "https":
            ctx = ssl.create_default_context()
            conn = http.client.HTTPSConnection(self.host, self.port or 443, timeout=self.timeout, context=ctx)
            if self.resolve_ip:
                conn._dns_host = self.resolve_ip  # type: ignore
                orig = conn.connect
                ip = self.resolve_ip
                def connect_pinned():
                    sock = socket.create_connection((ip, conn.port), conn.timeout)
                    conn.sock = ctx.wrap_socket(sock, server_hostname=self.host)
                conn.connect = connect_pinned  # type: ignore
            return conn
        conn = http.client.HTTPConnection(self.host, self.port or 80, timeout=self.timeout)
        if self.resolve_ip:
            ip = self.resolve_ip
            def connect_pinned():
                conn.sock = socket.create_connection((ip, conn.port), conn.timeout)
            conn.connect = connect_pinned  # type: ignore
        return conn

    def get(self, url: str, limit: int = 2_000_000):
        """Return status, final_url, chain, headers, body. Follows up to 6 redirects. Never POST."""
        chain = []
        current = url
        body = b""
        headers = {}
        status = 0
        for _ in range(6):
            parsed = urlparse(current)
            # external or different host: plain connection
            if parsed.hostname != self.host or (parsed.scheme == "https") != (self.scheme == "https"):
                return self._external(current, chain)
            path = parsed.path or "/"
            if parsed.query:
                path += "?" + parsed.query
            conn = self._connect()
            try:
                conn.request("GET", path, headers={"User-Agent": "TrueFixAudit/1.0", "Host": self.host, "Accept": "*/*"})
                resp = conn.getresponse()
                status = resp.status
                headers = {k.lower(): v for k, v in resp.getheaders()}
                loc = headers.get("location")
                chunk = resp.read(limit)
                body = chunk
                chain.append({"url": current, "status": status})
                if status in (301, 302, 303, 307, 308) and loc:
                    current = urljoin(current, loc)
                    continue
                break
            except Exception as exc:
                chain.append({"url": current, "status": 0, "error": str(exc)})
                return 0, current, chain, {}, b""
            finally:
                conn.close()
        return status, current, chain, headers, body

    def _external(self, url, chain):
        import http.client
        parsed = urlparse(url)
        if parsed.scheme not in ("http", "https"):
            chain.append({"url": url, "status": 0, "error": "unsupported"})
            return 0, url, chain, {}, b""
        try:
            if parsed.scheme == "https":
                conn = http.client.HTTPSConnection(parsed.hostname, parsed.port or 443, timeout=self.timeout)
            else:
                conn = http.client.HTTPConnection(parsed.hostname, parsed.port or 80, timeout=self.timeout)
            path = parsed.path or "/"
            if parsed.query:
                path += "?" + parsed.query
            conn.request("GET", path, headers={"User-Agent": "Mozilla/5.0 TrueFixAudit/1.0"})
            resp = conn.getresponse()
            status = resp.status
            headers = {k.lower(): v for k, v in resp.getheaders()}
            body = resp.read(200_000)
            conn.close()
            chain.append({"url": url, "status": status})
            loc = headers.get("location")
            if status in (301, 302, 303, 307, 308) and loc and len(chain) < 6:
                return self._external(urljoin(url, loc), chain)
            return status, url, chain, headers, body
        except Exception as exc:
            chain.append({"url": url, "status": 0, "error": type(exc).__name__ + ": " + str(exc)[:180]})
            return 0, url, chain, {}, b""


def same_site(base: str, url: str) -> bool:
    b = urlparse(base)
    u = urlparse(url)
    if u.scheme in ("mailto", "tel", "javascript"):
        return False
    if not u.netloc:
        return True
    return u.hostname == b.hostname


def norm(base: str, href: str) -> str:
    absu = urljoin(base if base.endswith("/") else base + "/", href)
    absu, _frag = urldefrag(absu)
    p = urlparse(absu)
    path = p.path or "/"
    if path != "/" and path.endswith("/index.html"):
        path = path[: -len("index.html")]
    return p._replace(path=path, fragment="").geturl()


def meta_map(parser: PageParser):
    out = {}
    for m in parser.metas:
        key = (m.get("name") or m.get("property") or m.get("http-equiv") or "").lower()
        if key:
            out[key] = m.get("content", "")
    return out


def add(findings, severity, url, check, evidence):
    findings.append({"severity": severity, "url": url, "check": check, "evidence": evidence[:500]})


def hours_match(visible: str, schema_hours) -> bool:
    vis = "9:00 AM" in visible and "5:00 PM" in visible and "Monday" in visible and "Saturday" in visible and "Sunday" in visible
    if not schema_hours:
        return False
    spec = schema_hours[0] if isinstance(schema_hours, list) else schema_hours
    days = spec.get("dayOfWeek") or []
    ok_days = all(d in days for d in ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"])
    return vis and ok_days and spec.get("opens") == "09:00" and spec.get("closes") == "17:00"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", required=True)
    ap.add_argument("--resolve", default="", help="Pin truefixauto.co to this IP")
    ap.add_argument("--out", required=True)
    ap.add_argument("--workers", type=int, default=12)
    args = ap.parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    fetcher = Fetcher(args.base, args.resolve or None)
    findings = []
    t0 = time.time()

    robots_status, robots_final, robots_chain, _, robots_body = fetcher.get(urljoin(args.base + "/", "robots.txt"))
    sitemap_url = urljoin(args.base + "/", "sitemap.xml")
    sm_status, _, sm_chain, _, sm_body = fetcher.get(sitemap_url)
    sm_text = sm_body.decode("utf-8", "replace")
    sitemap_urls = re.findall(r"<loc>\s*([^<]+)\s*</loc>", sm_text)
    # rewrite sitemap hosts to the base host so local audits work
    base_host = urlparse(args.base).netloc
    def to_base(u):
        p = urlparse(u.strip())
        return urlparse(args.base)._replace(path=p.path or "/", query=p.query, fragment="").geturl()
    sitemap_urls = [to_base(u) for u in sitemap_urls]
    (out / "sitemap-urls.txt").write_text("\n".join(sitemap_urls) + "\n")

    seeds = set(sitemap_urls)
    seeds.add(to_base(args.base + "/"))
    for extra in ("/404.html", "/en/", "/en/contact/", "/es/", "/es/contact/", "/en/services/", "/this-page-should-not-exist-audit"):
        seeds.add(to_base(args.base + extra))

    pages = {}
    inbound = defaultdict(set)
    queue = list(seeds)
    seen = set()
    asset_urls = set()
    external = set()

    def fetch_html(url):
        status, final, chain, headers, body = fetcher.get(url)
        return url, status, final, chain, headers, body

    # crawl internal HTML
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        while queue:
            batch = []
            while queue and len(batch) < args.workers * 2:
                u = queue.pop(0)
                u = norm(args.base, u)
                if u in seen:
                    continue
                if not same_site(args.base, u):
                    continue
                seen.add(u)
                batch.append(u)
            if not batch:
                break
            futs = [pool.submit(fetch_html, u) for u in batch]
            for fut in as_completed(futs):
                url, status, final, chain, headers, body = fut.result()
                ctype = ""
                text = body.decode("utf-8", "replace") if body else ""
                is_html = "<html" in text[:2000].lower() or text.lstrip().startswith("<!")
                pages[url] = {"status": status, "final": final, "chain": chain, "html": text if is_html else "", "bytes": len(body)}
                if not is_html or status >= 400 and "This page moved" not in text:
                    continue
                parser = PageParser()
                try:
                    parser.feed(text)
                except Exception as exc:
                    add(findings, "should_fix", url, "parse", str(exc))
                    continue
                pages[url]["parser"] = True
                for href in parser.links:
                    if not href or href.startswith(("mailto:", "tel:", "javascript:")):
                        continue
                    absu = urljoin(url, href)
                    absu_nof, frag = urldefrag(absu)
                    if frag and norm(args.base, absu_nof) == norm(args.base, url):
                        pages[url].setdefault("anchors", []).append(frag)
                    if same_site(args.base, absu_nof):
                        n = norm(args.base, absu_nof)
                        path = urlparse(n).path
                        if re.search(r"\.(css|js|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|map)$", path, re.I):
                            asset_urls.add(n)
                        else:
                            inbound[n].add(url)
                            if n not in seen:
                                queue.append(n)
                    else:
                        if absu_nof.startswith("http"):
                            external.add(absu_nof.split("#")[0])
                for asset in parser.assets:
                    if not asset or asset.startswith(("mailto:", "tel:", "javascript:", "data:")):
                        continue
                    absu = urljoin(url, asset).split("#")[0]
                    if same_site(args.base, absu):
                        path = urlparse(absu).path
                        if path.endswith(".html") or path.endswith("/") or not re.search(r"\.\w+$", path):
                            continue
                        asset_urls.add(norm(args.base, absu))
                    elif absu.startswith("http"):
                        # fonts and CDNs
                        if re.search(r"\.(css|js|woff2?|ttf)(\?|$)", absu) or "fonts.googleapis" in absu or "fonts.gstatic" in absu:
                            external.add(absu)
                pages[url]["parsed"] = {
                    "title": parser.title,
                    "h1": parser.h1,
                    "metas": meta_map(parser),
                    "rels": parser.links_rel,
                    "forms": parser.forms,
                    "imgs": parser.imgs,
                    "visible": " ".join(parser.visible),
                    "jsonld": parser.jsonld,
                    "ids": sorted(parser.ids),
                    "anchors": pages[url].get("anchors", []),
                }

    url_list = sorted(pages)
    (out / "urls.txt").write_text("\n".join(url_list) + "\n")

    # asset checks
    asset_fail = []
    def check_url(u):
        status, final, chain, headers, body = fetcher.get(u, limit=1000)
        return u, status, chain[-1].get("error", "") if chain else ""
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        for fut in as_completed([pool.submit(check_url, u) for u in sorted(asset_urls)]):
            u, status, err = fut.result()
            if status >= 400 or status == 0:
                asset_fail.append((u, status, err))
                add(findings, "critical", u, "asset", f"HTTP {status} {err}")

    ext_fail = []
    with ThreadPoolExecutor(max_workers=min(8, args.workers)) as pool:
        for fut in as_completed([pool.submit(check_url, u) for u in sorted(external)]):
            u, status, err = fut.result()
            if status == 429:
                add(findings, "note", u, "external-rate-limit", "HTTP 429. The host answered, so this is not counted as a dead link.")
            elif status >= 400 or status == 0:
                ext_fail.append((u, status, err))
                sev = "critical" if status in (404, 410) or status == 0 else "should_fix"
                add(findings, sev, u, "external", f"HTTP {status} {err}")

    titles = defaultdict(list)
    descs = defaultdict(list)
    html_pages = 0
    for url, info in pages.items():
        parsed = info.get("parsed")
        if not parsed:
            probe = urlparse(url).path in ("/404.html", "/en/services/", "/this-page-should-not-exist-audit")
            if info["status"] >= 400 and classify(url) == "page" and not probe:
                add(findings, "critical", url, "status", f"HTTP {info['status']} chain={info['chain']}")
            continue
        html_pages += 1
        kind = classify(url)
        html = info["html"]
        title = parsed["title"][0] if parsed["title"] else ""
        if len(parsed["title"]) != 1:
            add(findings, "should_fix", url, "title", f"{len(parsed['title'])} title tags")
        elif title:
            titles[title].append(url)
        metas = parsed["metas"]
        desc = metas.get("description", "")
        if not desc and kind == "page":
            add(findings, "should_fix", url, "description", "missing meta description")
        elif desc:
            descs[desc].append(url)
        if kind == "page":
            canon = ""
            for rel in parsed["rels"]:
                if "canonical" in (rel.get("rel") or "").lower():
                    canon = rel.get("href", "")
            if not canon:
                add(findings, "should_fix", url, "canonical", "missing")
            if "og:title" not in metas or "og:description" not in metas:
                add(findings, "nice", url, "og", "missing og:title or og:description")
            if "twitter:card" not in metas:
                add(findings, "nice", url, "twitter", "missing twitter:card")
            if "viewport" not in metas:
                add(findings, "critical", url, "viewport", "missing")
            icons = [r for r in parsed["rels"] if "icon" in (r.get("rel") or "")]
            if not icons:
                add(findings, "should_fix", url, "favicon", "no icon link")
            if len(parsed["h1"]) != 1:
                add(findings, "should_fix", url, "h1", f"{len(parsed['h1'])} h1: {parsed['h1'][:3]}")
            ids = set(parsed["ids"])
            for frag in parsed["anchors"]:
                if frag not in ids:
                    add(findings, "should_fix", url, "anchor", f"#{frag} missing on this page")
            vis = parsed["visible"]
            for m in PLACEHOLDER.finditer(vis):
                snippet = vis[max(0, m.start()-30):m.end()+30]
                if ONGOING.search(snippet) and m.group(0).lower().startswith("coming"):
                    continue
                add(findings, "should_fix", url, "placeholder", snippet)
            if ONGOING.search(vis):
                add(findings, "note", url, "ongoing", "Owner-approved 'Ongoing.' present. Not a failure.")
            # NAP on full pages (not tiny redirect stubs)
            if kind == "page" and "tel:+17198773191" in html:
                if EXPECTED["street"] not in vis:
                    add(findings, "critical", url, "nap-address", "street not in visible text")
                if EXPECTED["phone_text"] not in vis and "877-3191" not in vis:
                    add(findings, "critical", url, "nap-phone", "phone not visible")
                if EXPECTED["email"] not in vis:
                    add(findings, "critical", url, "nap-email", "email not visible")
                if "Monday to Saturday, 9:00 AM to 5:00 PM" not in vis:
                    add(findings, "critical", url, "nap-hours", "hours sentence missing")
            if "G-QNPCPGHSTY" not in html and kind == "page":
                add(findings, "critical", url, "ga4", "G-QNPCPGHSTY missing")
            if "clarity.ms/tag" not in html and kind == "page":
                add(findings, "critical", url, "clarity", "Clarity tag missing")
            if "Schedule Service" not in vis and kind == "page" and urlparse(url).path not in ("/404.html",):
                # key pages should have the button; flag all real pages missing it
                if urlparse(url).path.endswith(".html") or urlparse(url).path in ("/", "/diesel/", "/blog/"):
                    add(findings, "should_fix", url, "booking", "no Schedule Service text")
            for img in parsed["imgs"]:
                if img["alt"] is None:
                    add(findings, "should_fix", url, "alt", img["src"][:180])
            for form in parsed["forms"]:
                action = form["action"]
                if action.lower().startswith("mailto:"):
                    add(findings, "critical", url, "form-mailto", f"mailto form fields={len(form['fields'])} action={action}")
                else:
                    add(findings, "should_fix", url, "form", f"method={form['method']} action={action} fields={form['fields']}")
            # json-ld
            for raw in parsed["jsonld"]:
                try:
                    data = json.loads(raw)
                except Exception as exc:
                    add(findings, "critical", url, "jsonld", f"parse error {exc}")
                    continue
                blobs = data if isinstance(data, list) else [data]
                for blob in blobs:
                    if not isinstance(blob, dict):
                        continue
                    types = blob.get("@type")
                    if types in (["AutoRepair", "LocalBusiness"], "AutoRepair", "LocalBusiness"):
                        addr = blob.get("address") or {}
                        if addr.get("streetAddress") != EXPECTED["street"] or addr.get("postalCode") != EXPECTED["postal"]:
                            add(findings, "critical", url, "schema-address", json.dumps(addr)[:240])
                        if blob.get("email") != EXPECTED["email"]:
                            add(findings, "critical", url, "schema-email", str(blob.get("email")))
                        if blob.get("telephone") not in ("+1-719-877-3191",):
                            add(findings, "critical", url, "schema-phone", str(blob.get("telephone")))
                        if not hours_match(vis, blob.get("openingHoursSpecification")):
                            add(findings, "should_fix", url, "schema-hours", "visible hours and schema opens/closes do not match")
                    if blob.get("@type") == "FAQPage":
                        for q in blob.get("mainEntity") or []:
                            ans = ((q.get("acceptedAnswer") or {}).get("text") or "")
                            if ans and ans not in vis and ans.replace("  ", " ") not in vis:
                                add(findings, "should_fix", url, "faq-json", f"{q.get('name','')[:80]} answer not in visible text")
            # tel / mailto
            for href in re.findall(r'href="(tel:[^"]+|mailto:[^"]+)"', html):
                if href.startswith("tel:") and href != EXPECTED["tel"]:
                    add(findings, "should_fix", url, "tel", href)
                if href.startswith("mailto:") and not href.lower().startswith(EXPECTED["mailto"]):
                    add(findings, "should_fix", url, "mailto", href)

    for title, urls in titles.items():
        if len(urls) > 1:
            add(findings, "should_fix", urls[0], "duplicate-title", f"{title} on {len(urls)} urls")
    for desc, urls in descs.items():
        if len(urls) > 1 and len(desc) > 40:
            add(findings, "nice", urls[0], "duplicate-description", f"shared by {len(urls)} urls")

    # sitemap coverage
    sm_set = set(norm(args.base, u) for u in sitemap_urls)
    linked = set(inbound) | {norm(args.base, args.base + "/")}
    linked_not_sm = sorted(u for u in linked if u not in sm_set and classify(u) == "page" and not urlparse(u).path.endswith("/404.html"))
    sm_not_linked = sorted(u for u in sm_set if u not in inbound and urlparse(u).path not in ("/", ""))
    for u in linked_not_sm:
        add(findings, "should_fix", u, "not-in-sitemap", "linked internally but missing from sitemap")
    for u in sm_not_linked:
        add(findings, "nice", u, "sitemap-orphan", "in sitemap but no internal link found")

    # social visibility on a representative page
    home = pages.get(norm(args.base, args.base + "/"), {})
    home_html = home.get("html", "")
    for social in SOCIAL:
        if social not in home_html:
            add(findings, "critical", norm(args.base, args.base + "/"), "social-missing", social)

    # privacy
    priv = norm(args.base, args.base + "/privacy-policy.html")
    pinfo = pages.get(priv, {})
    if "clarity.microsoft.com/privacy" not in pinfo.get("html", "") and "learn.microsoft.com/en-us/clarity" in pinfo.get("html", ""):
        add(findings, "critical", priv, "clarity-doc", "dead learn.microsoft.com Clarity link still present")

    # 404 / stubs
    def body_has(path, needle):
        info = pages.get(norm(args.base, args.base + path), {})
        return needle in info.get("html", ""), info.get("status")
    for path, needle in (
        ("/es/", 'url=https://truefixauto.co/"'),
        ("/es/contact/", "contact.html"),
        ("/en/", 'url=https://truefixauto.co/"'),
        ("/en/contact/", "contact.html"),
    ):
        ok, status = body_has(path, needle)
        if not ok:
            add(findings, "critical", norm(args.base, args.base + path), "redirect-stub", f"status {status} expected redirect markup")
    for path in ("/en/services/", "/this-page-should-not-exist-audit"):
        info = pages.get(norm(args.base, args.base + path), {})
        html = info.get("html", "")
        branded = "This page moved or doesn't exist." in html
        if not branded:
            add(findings, "should_fix", norm(args.base, args.base + path), "branded-404", f"status {info.get('status')} branded={branded} bytes={info.get('bytes')}")

    # SSL, redirects, DNS. Read only.
    ssl_note = ""
    try:
        ctx = ssl.create_default_context()
        host = "truefixauto.co"
        ip = args.resolve or host
        with socket.create_connection((ip, 443), 15) as sock:
            with ctx.wrap_socket(sock, server_hostname="truefixauto.co") as ssock:
                cert = ssock.getpeercert()
                ssl_note = f"subject={cert.get('subject')} notAfter={cert.get('notAfter')}"
    except Exception as exc:
        ssl_note = "could not read cert: " + str(exc)
        add(findings, "critical", "https://truefixauto.co", "ssl", ssl_note)

    dns = {}
    for rtype in ("A", "AAAA", "CNAME", "MX", "TXT", "NS"):
        try:
            proc = subprocess.run(["dig", "+short", rtype, "truefixauto.co"], capture_output=True, text=True, timeout=15)
            dns[rtype] = proc.stdout.strip()
        except Exception as exc:
            dns[rtype] = "unavailable: " + str(exc)

    http_notes = {}
    ext_fetcher = Fetcher("https://truefixauto.co", None)
    for label, url in (
        ("http", "http://truefixauto.co/"),
        ("www", "https://www.truefixauto.co/"),
    ):
        try:
            status, final, chain, _, _ = ext_fetcher._external(url, [])
            http_notes[label] = {"status": status, "final": final, "chain": chain}
        except Exception as exc:
            http_notes[label] = {"error": str(exc)}

    # oversized images: content-length via a short GET already stored? recheck assets ending with images over 400kb from earlier bodies not stored.
    # Flag from img width attributes over 2000 or known large files by a HEAD-like get of content length.
    big = []
    img_urls = [u for u in asset_urls if re.search(r"\.(png|jpe?g|webp|gif)$", urlparse(u).path, re.I)]
    def size_of(u):
        status, final, chain, headers, body = fetcher.get(u, limit=50)
        length = int(headers.get("content-length") or 0)
        if not length:
            # body was truncated; do a range? skip
            length = len(body)
        return u, status, length
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        for fut in as_completed([pool.submit(size_of, u) for u in img_urls]):
            u, status, length = fut.result()
            if length > 400_000:
                big.append((u, length))
                add(findings, "nice", u, "oversized-image", f"{length} bytes")

    counts = {
        "urls_checked": len(pages),
        "html_with_parser": html_pages,
        "sitemap_urls": len(sitemap_urls),
        "assets_checked": len(asset_urls),
        "external_checked": len(external),
        "links_checked": len(asset_urls) + len(external) + sum(len(v) for v in inbound.values()),
        "failures": len([f for f in findings if f["severity"] in ("critical", "should_fix")]),
        "critical": len([f for f in findings if f["severity"] == "critical"]),
        "should_fix": len([f for f in findings if f["severity"] == "should_fix"]),
        "nice": len([f for f in findings if f["severity"] == "nice"]),
        "notes": len([f for f in findings if f["severity"] == "note"]),
        "seconds": round(time.time() - t0, 1),
    }
    spell = "not run"
    word_path = Path("/usr/share/dict/words")
    if not word_path.exists():
        word_path = Path("/tmp/words_alpha.txt")
    words = set()
    if word_path.exists() and word_path.stat().st_size > 1000:
        words = {w.strip().lower() for w in word_path.read_text(errors="replace").splitlines() if w.strip()}
    allow = {
        "truefix", "tekmetric", "duramax", "cummins", "pikes", "klarna", "sunbit",
        "synchrony", "affirm", "colorado", "gmail", "https", "www", "json", "webp",
        "svg", "png", "favicon", "noindex", "viewport", "og", "dvi", "abs", "ac",
        "gmc", "vin", "obd", "ecu", "cv", "suv", "suvs", "jdm", "ppi", "nap",
        "rideshare", "powerstroke", "duramax", "preconnect", "srcset",
    }
    if words:
        bad_spell = []
        for url, info in pages.items():
            parsed = info.get("parsed")
            if not parsed:
                continue
            for raw in re.findall(r"[A-Za-z][A-Za-z']{3,}", parsed["visible"]):
                w = raw.strip("'").lower()
                if w in words or w in allow or w.endswith("s") and w[:-1] in words:
                    continue
                if raw.isupper():
                    continue
                bad_spell.append((url, raw))
        # keep a short sample; full list is in the report
        for url, raw in bad_spell[:30]:
            add(findings, "nice", url, "spell", raw)
        spell = f"checked against {word_path}. Unknown words: {len(bad_spell)}. First 30 are listed as nice."
        counts["spell_unknown"] = len(bad_spell)
    else:
        spell = "could not verify: no word list at /usr/share/dict/words or /tmp/words_alpha.txt"
    counts["failures"] = len([f for f in findings if f["severity"] in ("critical", "should_fix")])
    counts["critical"] = len([f for f in findings if f["severity"] == "critical"])
    counts["should_fix"] = len([f for f in findings if f["severity"] == "should_fix"])
    counts["nice"] = len([f for f in findings if f["severity"] == "nice"])
    counts["notes"] = len([f for f in findings if f["severity"] == "note"])
    report = {
        "base": args.base,
        "resolve": args.resolve,
        "robots_status": robots_status,
        "sitemap_status": sm_status,
        "counts": counts,
        "ssl": ssl_note,
        "dns": dns,
        "http_redirects": http_notes,
        "linked_not_in_sitemap": linked_not_sm,
        "sitemap_not_linked": sm_not_linked,
        "spellcheck": spell,
        "findings": findings,
        "could_not_verify": [
            spell,
            "Form fields were inspected only. Nothing was submitted.",
            "python http.server does not serve /404.html for unknown paths. GitHub Pages does. A missing branded body on a local unknown URL is the server, not the 404.html file.",
            "Mobile overflow is not measured inside this HTTP audit. It was checked separately in the browser for the staged footer, 404, and rideshare header.",
        ],
    }
    (out / "report.json").write_text(json.dumps(report, indent=2))
    print(json.dumps(counts, indent=2))
    print("critical", counts["critical"], "should_fix", counts["should_fix"])
    for f in findings:
        if f["severity"] == "critical":
            print("CRIT", f["url"], f["check"], f["evidence"][:160])


if __name__ == "__main__":
    main()
