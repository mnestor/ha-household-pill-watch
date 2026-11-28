"""The committed panel bundle was built from this version (banner check)."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "household_pill_watch"


def test_bundle_banner_matches_manifest_version():
    version = json.loads((ROOT / "manifest.json").read_text())["version"]
    first = (ROOT / "frontend" / "household-pill-watch-panel.js").read_text().splitlines()[0]
    assert first == f"/*! household_pill_watch frontend {version} */"


def test_bundle_defines_the_panel_element():
    bundle = (ROOT / "frontend" / "household-pill-watch-panel.js").read_text()
    assert "household-pill-watch-panel" in bundle
