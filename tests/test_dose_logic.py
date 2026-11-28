"""Pure fork logic for step 2: dose deadline/missed and picking the skip target.

dose_logic.py has no Home Assistant imports, so it is loaded in isolation.
"""

import importlib.util
import sys
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

_MODULE = (
    Path(__file__).resolve().parent.parent
    / "custom_components"
    / "household_pill_watch"
    / "dose_logic.py"
)
_spec = importlib.util.spec_from_file_location("dose_logic", _MODULE)
dl = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = dl  # dataclasses look their module up
_spec.loader.exec_module(dl)

NY = ZoneInfo("America/New_York")
TODAY = date(2026, 11, 28)


def ny(h, m=0, day=TODAY):
    return datetime(day.year, day.month, day.day, h, m, tzinfo=NY)


# --- deadline / missed --------------------------------------------------------


def test_deadline_is_scheduled_plus_window():
    assert dl.deadline_at(ny(8), 240) == ny(12)


def test_no_deadline_without_a_scheduled_time():
    assert dl.deadline_at(None, 240) is None


def test_not_missed_inside_window():
    assert dl.is_missed(ny(8), 240, ny(11, 59), handled=False, paused=False) is False


def test_missed_at_deadline_when_not_handled():
    assert dl.is_missed(ny(8), 240, ny(12), handled=False, paused=False) is True


def test_given_or_skipped_dose_is_never_missed():
    assert dl.is_missed(ny(8), 240, ny(13), handled=True, paused=False) is False


def test_paused_dose_is_never_missed():
    assert dl.is_missed(ny(8), 240, ny(13), handled=False, paused=True) is False


def test_unscheduled_dose_is_never_missed():
    assert dl.is_missed(None, 240, ny(13), handled=False, paused=False) is False


# --- pick_skip_target ---------------------------------------------------------


def slot(key, h, m=0, today=True, tomorrow=True, handled=False, paused=False):
    return dl.DoseSlot(
        key=key,
        hour=h,
        minute=m,
        due_today=today,
        due_tomorrow=tomorrow,
        handled=handled,
        paused=paused,
        scheduled_at=ny(h, m) if today else None,
    )


MORNING = slot("morning", 8)
EVENING = slot("evening", 20)


def test_skip_next_picks_the_next_dose_later_today():
    target = dl.pick_skip_target([MORNING, EVENING], ny(9), TODAY)
    assert target == ("evening", TODAY)


def test_skip_next_ignores_a_dose_that_is_already_due():
    # 08:00 is due but not taken at 08:30: "skip next" means the evening dose.
    # Skipping the due one is the dose's own Skip button.
    target = dl.pick_skip_target([MORNING, EVENING], ny(8, 30), TODAY)
    assert target == ("evening", TODAY)


def test_skip_next_rolls_to_tomorrow_after_the_last_dose():
    target = dl.pick_skip_target([MORNING, EVENING], ny(21), TODAY)
    assert target == ("morning", TODAY + timedelta(days=1))


def test_skip_next_skips_doses_already_handled_today():
    done = slot("evening", 20, handled=True)  # skipped earlier
    target = dl.pick_skip_target([MORNING, done], ny(9), TODAY)
    assert target == ("morning", TODAY + timedelta(days=1))


def test_skip_next_tomorrow_respects_schedule_and_order():
    weekend_only = slot("weekend_morning", 9, today=False, tomorrow=True)
    weekday_morning = slot("weekday_morning", 8, today=True, tomorrow=False)
    target = dl.pick_skip_target([weekday_morning, weekend_only], ny(21), TODAY)
    assert target == ("weekend_morning", TODAY + timedelta(days=1))


def test_skip_next_ignores_paused_doses():
    paused = slot("evening", 20, paused=True)
    target = dl.pick_skip_target([MORNING, paused], ny(9), TODAY)
    assert target == ("morning", TODAY + timedelta(days=1))


def test_skip_next_nothing_scheduled():
    assert dl.pick_skip_target([], ny(9), TODAY) is None
