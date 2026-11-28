"""Fork defaults that differ from upstream."""

import importlib.util
from pathlib import Path

_CONST = (
    Path(__file__).resolve().parent.parent
    / "custom_components"
    / "household_pill_watch"
    / "const.py"
)
_spec = importlib.util.spec_from_file_location("med_const_fork", _CONST)
const = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(const)


def test_latest_dose_window_defaults_to_four_hours():
    # nag_minutes is the window in which a dose can still be taken; after it
    # the dose is missed. Mike's household default is 4 hours (upstream: 45 min).
    # Existing patients keep the value stored in their options.
    assert const.DEFAULT_NAG_MINUTES == 240


def test_nag_interval_defaults_to_ten_minutes():
    # Matches the household's previous reminder automation (every 10 minutes).
    assert const.DEFAULT_NAG_INTERVAL == 10
