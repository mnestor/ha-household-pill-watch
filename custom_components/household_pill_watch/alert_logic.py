"""Alert decisions for one dose occurrence (pure, no Home Assistant imports).

Inside an alert zone a due dose is nagged (critical) every `nag_interval`
minutes until it is given, skipped or paused, or its deadline passes. Outside,
the patient gets one non-critical notice ("I'll remind you when you're back"),
and the nag starts the moment they enter an alert zone. Past the deadline the
dose is announced as missed once. The caller keeps the returned state per dose
and passes it back on the next call; a new medication day starts fresh.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, replace
from datetime import date, datetime, timedelta
from enum import Enum


class Kind(Enum):
    NONE = "none"  # nothing to send
    NAG = "nag"  # critical reminder (in an alert zone)
    NOTICE = "notice"  # one non-critical "will remind you when you're back"
    MISSED = "missed"  # one notice that the deadline passed
    TRAVEL = "travel"  # away notice when far from every zone: "travelling?"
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
    travelling: bool = False  # out of zone and beyond the travel distance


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
        kind = Kind.TRAVEL if presence.travelling else Kind.NOTICE
        return kind, replace(state, alerted=True, active=True)
    return Kind.NONE, state


_EARTH_MILES = 3958.8


def _haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Central angle between two points, in radians."""
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * math.asin(math.sqrt(a))


def distance_miles(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    return _haversine(lat1, lon1, lat2, lon2) * _EARTH_MILES


def in_any_place(
    lat: float | None, lon: float | None, places: list[dict]
) -> str | None:
    """Name of the temporary place (center + radius in metres) the point is in."""
    if lat is None or lon is None:
        return None
    for place in places:
        metres = (
            distance_miles(lat, lon, place["latitude"], place["longitude"]) * 1609.344
        )
        if metres <= float(place.get("radius", 150)):
            return str(place.get("name") or "Here")
    return None


def prune_places(
    places: list[dict], home_since: datetime | None, now: datetime
) -> list[dict]:
    """Temporary places expire once the patient has been in a permanent alert
    zone for a day (the trip is over)."""
    if home_since is not None and now - home_since >= timedelta(hours=24):
        return []
    return places


def closest_zone(
    lat: float | None, lon: float | None, zones: list[tuple[str, float, float]]
) -> str | None:
    """Name of the zone nearest to (lat, lon), for "back at <zone>" wording.

    Without a location, the first configured zone (normally Home).
    """
    if not zones:
        return None
    if lat is None or lon is None:
        return zones[0][0]

    return min(zones, key=lambda z: _haversine(lat, lon, z[1], z[2]))[0]
