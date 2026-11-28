"""Alert decisions for one dose occurrence (pure, no Home Assistant imports).

Inside an alert zone a due dose is nagged (critical) every `nag_interval`
minutes until it is given, skipped or paused, or its deadline passes. Outside,
the patient gets one non-critical notice ("I'll remind you when you're back"),
and the nag starts the moment they enter an alert zone. Past the deadline the
dose is announced as missed once. The caller keeps the returned state per dose
and passes it back on the next call; a new medication day starts fresh.
"""

from __future__ import annotations

from dataclasses import dataclass, replace
from datetime import date, datetime, timedelta
from enum import Enum


class Kind(Enum):
    NONE = "none"  # nothing to send
    NAG = "nag"  # critical reminder (in an alert zone)
    NOTICE = "notice"  # one non-critical "will remind you when you're back"
    MISSED = "missed"  # one notice that the deadline passed
    CLEAR = "clear"  # remove the notification that is showing


@dataclass(frozen=True)
class DoseAlertInput:
    key: str
    scheduled_at: datetime | None
    deadline_at: datetime | None
    handled: bool  # given or skipped
    paused: bool


@dataclass(frozen=True)
class Presence:
    in_zone: bool
    arrived_at: datetime | None  # when they last entered an alert zone


@dataclass(frozen=True)
class DoseAlertState:
    day: date
    alerted: bool = False  # anything sent for this occurrence
    active: bool = False  # a notification is currently showing
    last_nag: datetime | None = None
    missed_sent: bool = False


def decide(
    dose: DoseAlertInput,
    presence: Presence,
    now: datetime,
    nag_interval_minutes: int,
    state: DoseAlertState | None,
) -> tuple[Kind, DoseAlertState | None]:
    """What to do for this dose right now, and the state to keep."""
    if dose.scheduled_at is None:
        if state is not None and state.active:
            return Kind.CLEAR, replace(state, active=False)
        return Kind.NONE, state

    day = dose.scheduled_at.date()
    if state is None or state.day != day:
        state = DoseAlertState(day=day)

    if dose.handled or dose.paused:
        if state.active:
            return Kind.CLEAR, replace(state, active=False)
        return Kind.NONE, state

    if now < dose.scheduled_at:
        return Kind.NONE, state

    if dose.deadline_at is not None and now >= dose.deadline_at:
        if not state.missed_sent:
            return Kind.MISSED, replace(
                state, missed_sent=True, alerted=True, active=False
            )
        return Kind.NONE, state

    if presence.in_zone:
        arrived_since_last = (
            presence.arrived_at is not None
            and state.last_nag is not None
            and presence.arrived_at > state.last_nag
        )
        interval_up = state.last_nag is None or now - state.last_nag >= timedelta(
            minutes=int(nag_interval_minutes)
        )
        if arrived_since_last or interval_up:
            return Kind.NAG, replace(state, last_nag=now, alerted=True, active=True)
        return Kind.NONE, state

    if not state.alerted:
        return Kind.NOTICE, replace(state, alerted=True, active=True)
    return Kind.NONE, state
