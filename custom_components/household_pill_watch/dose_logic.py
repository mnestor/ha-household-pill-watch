"""Pure fork logic: dose deadline / missed, and which dose "skip next" means.

No Home Assistant imports, so it is unit tested on its own (tests/test_dose_logic.py).
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, timedelta


def deadline_at(scheduled_at: datetime | None, window_minutes: int) -> datetime | None:
    """The latest a dose can still be taken: its scheduled moment plus the window
    (upstream's nag_minutes). Real elapsed time, so a zone change mid-window
    neither shortens nor stretches it."""
    if scheduled_at is None:
        return None
    return scheduled_at + timedelta(minutes=int(window_minutes))


def is_missed(
    scheduled_at: datetime | None,
    window_minutes: int,
    now: datetime,
    *,
    handled: bool,
    paused: bool,
) -> bool:
    """Past its deadline and neither given, skipped nor paused."""
    deadline = deadline_at(scheduled_at, window_minutes)
    if deadline is None or handled or paused:
        return False
    return now >= deadline


@dataclass(frozen=True)
class DoseSlot:
    """What pick_skip_target needs to know about one of a patient's doses."""

    key: str
    hour: int
    minute: int
    due_today: bool
    due_tomorrow: bool
    handled: bool
    paused: bool
    scheduled_at: datetime | None  # today's moment, when due today


def pick_skip_target(
    slots: list[DoseSlot], now: datetime, today: date
) -> tuple[str, date] | None:
    """The patient's next dose that is not yet due: (dose key, medication day).

    Later today if one is left (not yet due, not already given or skipped),
    otherwise the first dose scheduled tomorrow. A dose that is already due is
    deliberately not a candidate: skipping that one is its own Skip button, so
    "skip next" never silently swallows a dose that is waiting to be taken.
    """
    later_today = [
        s
        for s in slots
        if s.due_today
        and not s.handled
        and not s.paused
        and s.scheduled_at is not None
        and s.scheduled_at > now
    ]
    if later_today:
        first = min(later_today, key=lambda s: s.scheduled_at)
        return first.key, today
    tomorrow = [s for s in slots if s.due_tomorrow and not s.paused]
    if tomorrow:
        first = min(tomorrow, key=lambda s: (s.hour, s.minute))
        return first.key, today + timedelta(days=1)
    return None
