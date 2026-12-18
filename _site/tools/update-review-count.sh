#!/bin/sh
# Replace the Google review count and leave every other number alone.
# Usage: tools/update-review-count.sh OLD NEW
set -eu
if [ "$#" -ne 2 ]; then
  echo "usage: tools/update-review-count.sh OLD NEW" >&2
  exit 1
fi
OLD=$1
NEW=$2
case $OLD in
  ''|*[!0-9]*) echo "OLD must be a whole number" >&2; exit 1 ;;
esac
case $NEW in
  ''|*[!0-9]*) echo "NEW must be a whole number" >&2; exit 1 ;;
esac
ROOT=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)
exec python3 - "$ROOT" "$OLD" "$NEW" << 'PY'
import re
import sys
from pathlib import Path

root = Path(sys.argv[1])
old, new = sys.argv[2], sys.argv[3]
skip_suffix = {
    ".svg", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico",
    ".woff", ".woff2", ".ttf", ".eot", ".pdf", ".zip", ".gz",
}
# A review count sits next to review, Google, or rating words.
# Prices, map coordinates, SVG path data, and CSS lengths do not.
token = re.compile(r"(?<![A-Za-z0-9])" + re.escape(old) + r"(?!\d)")
cue = re.compile(r"review|google|rating", re.I)

changed_files = 0
changed_n = 0
for path in root.rglob("*"):
    if not path.is_file():
        continue
    if ".git" in path.parts or path.suffix.lower() in skip_suffix:
        continue
    if path.name == "update-review-count.sh":
        continue
    try:
        text = path.read_text(encoding="utf-8")
    except (UnicodeDecodeError, OSError):
        continue
    if old not in text:
        continue

    def repl(match, text=text):
        start = max(0, match.start() - 120)
        end = min(len(text), match.end() + 120)
        if not cue.search(text[start:end]):
            return match.group(0)
        return new

    updated, n = token.subn(repl, text)
    if updated != text:
        path.write_text(updated, encoding="utf-8")
        changed_files += 1
        changed_n += n
        print(f"{n}\t{path.relative_to(root).as_posix()}")

print(f"updated {changed_n} review counts in {changed_files} files ({old} -> {new})")
PY
