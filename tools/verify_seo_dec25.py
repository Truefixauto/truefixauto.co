#!/usr/bin/env python3
"""Verify Dec 25 SEO & page-speed batch against built _site/ output."""
from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "_site"

DIY_GUIDES = [
    "changing-a-flat-tire.html",
    "checking-coolant.html",
    "checking-engine-oil.html",
    "checking-tire-pressure.html",
    "first-car-checklist.html",
    "jump-start-a-car.html",
    "replacing-wiper-blades.html",
]

WEBP_TARGETS = [
    "img/services/maintenance-schedule-1-2x.webp",
    "img/services/maintenance-schedule-2-2x.webp",
    "img/services/automatic-transmission-system-2x.webp",
    "img/services/steering-rack-2x.webp",
    "img/services/truefix-ecu-diagnostics.webp",
    "img/services/truefix-ecu-diagnostics-2x.webp",
    "img/services/auto-electrical-system-2x.webp",
    "img/services/manual-clutch-system-2x.webp",
    "img/services/maintenance-schedule-1-1x.webp",
    "img/services/internal-combustion-engine-2x.webp",
    "img/services/serpentine-belt-v3-2x.webp",
    "img/services/check-engine-light-diagnostics-2x.webp",
    "img/shop-exterior.webp",
    "img/services/charging-starting-system-2x.webp",
    "img/services/fuel-delivery-system-2x.webp",
]

HREFLANG_EN = '<link rel="alternate" hreflang="en" href="https://truefixauto.co/">'
HREFLANG_ES = '<link rel="alternate" hreflang="es" href="https://truefixauto.co/espanol.html">'
HREFLANG_DEFAULT = '<link rel="alternate" hreflang="x-default" href="https://truefixauto.co/">'


class HeadParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.in_title = False
        self.metas: dict[str, str] = {}
        self.links: list[tuple[str, dict[str, str]]] = []
        self.jsonld: list[str] = []
        self._capture_json = False
        self._json_buf: list[str] = []
        self.raw_tel_bad: list[str] = []

    def handle_starttag(self, tag, attrs):
        a = {k: (v or "") for k, v in attrs}
        if tag == "title":
            self.in_title = True
        elif tag == "meta":
            name = a.get("name") or a.get("property", "")
            if name and a.get("content") is not None:
                self.metas[name] = a["content"]
        elif tag == "link":
            self.links.append((a.get("rel", ""), a))
        elif tag == "script" and a.get("type") == "application/ld+json":
            self._capture_json = True
            self._json_buf = []
        elif tag == "a":
            href = a.get("href", "")
            if href == "tel:7198773191" or (href.startswith("tel:719") and "+1" not in href):
                self.raw_tel_bad.append(href)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        elif tag == "script" and self._capture_json:
            self.jsonld.append("".join(self._json_buf))
            self._capture_json = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self._capture_json:
            self._json_buf.append(data)


def iter_html_pages() -> list[Path]:
    if not SITE.is_dir():
        raise SystemExit(f"Missing _site at {SITE}")
    return sorted(p for p in SITE.rglob("*.html") if p.is_file())


def main() -> int:
    errors: list[str] = []
    pages = iter_html_pages()
    rel_paths = {p.relative_to(SITE).as_posix() for p in pages}

    for name in DIY_GUIDES:
        path = SITE / name
        if not path.is_file():
            errors.append(f"DIY guide missing in _site: {name}")
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        if "twitter:card" not in text:
            errors.append(f"{name}: missing twitter:card")

    for page in pages:
        text = page.read_text(encoding="utf-8", errors="replace")
        rel = page.relative_to(SITE).as_posix()

        if "tel:7198773191" in text:
            errors.append(f"{rel}: tel:7198773191 without +1")

        parser = HeadParser()
        parser.feed(text)

        title = parser.title.strip()
        if len(title) > 65:
            errors.append(f"{rel}: title {len(title)} chars > 65: {title[:80]}")

        desc = parser.metas.get("description", "")
        if desc and len(desc) > 160:
            errors.append(f"{rel}: meta description {len(desc)} chars > 160")

        for block in parser.jsonld:
            try:
                json.loads(block)
            except json.JSONDecodeError as exc:
                errors.append(f"{rel}: JSON-LD parse error: {exc}")

    for home in ("index.html",):
        path = SITE / home
        if path.is_file():
            text = path.read_text(encoding="utf-8")
            for needle in (HREFLANG_EN, HREFLANG_ES, HREFLANG_DEFAULT):
                if needle not in text:
                    errors.append(f"{home}: missing {needle[:50]}...")

    espanol = SITE / "espanol.html"
    if espanol.is_file():
        text = espanol.read_text(encoding="utf-8")
        for needle in (HREFLANG_EN, HREFLANG_ES, HREFLANG_DEFAULT):
            if needle not in text:
                errors.append(f"espanol.html: missing {needle[:50]}...")

    webp_header = b"RIFF"
    for rel in WEBP_TARGETS:
        path = SITE / rel
        if not path.is_file():
            errors.append(f"WebP missing in _site: {rel}")
            continue
        size = path.stat().st_size
        if size >= 200 * 1024:
            errors.append(f"{rel}: {size} bytes >= 200 KB")
        head = path.read_bytes()[:4]
        if head != webp_header:
            errors.append(f"{rel}: invalid WebP header")

    # Also scan entire _site for bad tel links
    for page in pages:
        if "href=\"tel:7198773191\"" in page.read_text(encoding="utf-8", errors="replace"):
            rel = page.relative_to(SITE).as_posix()
            if not any(e.startswith(rel) and "tel:" in e for e in errors):
                errors.append(f"{rel}: tel:7198773191 without +1")

    if errors:
        print("SEO verification FAILED:\n", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1

    print(f"OK: {len(pages)} HTML pages, {len(WEBP_TARGETS)} WebP targets, all checks passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())