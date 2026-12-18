#!/usr/bin/env python3
"""Set each sitemap lastmod from that page's latest git commit date.

GitHub Pages will not run a Jekyll last-modified plugin, so this script
updates the committed sitemap.xml. The sitemap workflow runs it on every
push to main.
"""
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITEMAP = ROOT / "sitemap.xml"
ORIGIN = "https://truefixauto.co"


def page_path(loc):
    path = loc[len(ORIGIN):] if loc.startswith(ORIGIN) else loc
    if path in ("", "/"):
        return ROOT / "index.html"
    if path.endswith("/"):
        return ROOT / path.strip("/") / "index.html"
    return ROOT / path.lstrip("/")


def commit_date(path):
    if not path.exists():
        return None
    rel = path.relative_to(ROOT).as_posix()
    result = subprocess.run(
        ["git", "log", "-1", "--format=%cs", "--", rel],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=False,
    )
    date = result.stdout.strip()
    return date or None


def main():
    text = SITEMAP.read_text()

    def repl(match):
        loc = match.group(1)
        date = commit_date(page_path(loc))
        if not date:
            return match.group(0)
        # Keep any image sitemap entries that follow </lastmod>.
        return f"<url><loc>{loc}</loc><lastmod>{date}</lastmod>{match.group(2)}</url>"

    updated, n = re.subn(
        r"<url><loc>([^<]+)</loc><lastmod>[^<]*</lastmod>(.*?)</url>",
        repl,
        text,
    )
    if updated != text:
        SITEMAP.write_text(updated)
    print(f"checked {n} urls")


if __name__ == "__main__":
    main()
