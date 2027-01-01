#!/usr/bin/env python3
"""Compatibility wrapper. The sitemap lastmod generator lives in scripts/."""
import runpy
from pathlib import Path

runpy.run_path(str(Path(__file__).resolve().parents[1] / "scripts" / "update-sitemap-lastmod.py"), run_name="__main__")
