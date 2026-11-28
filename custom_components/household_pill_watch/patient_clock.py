"""Per-patient clock: dose times follow the time zone the patient is in.

A patient linked to a Home Assistant person follows the time zone reported by
that person's phone (the "Time Zone" attribute of the Mobile App's Geocoded
Location sensor). A patient with no linked person, or whose phone has never
reported a zone, uses Home Assistant's own time zone, exactly as before.

This module has no Home Assistant imports so it can be unit tested on its own.
The Home Assistant wiring (entity registry lookups, state tracking, scheduling)
lives in clock_runtime.py.
"""

from __future__ import annotations

from collections.abc import Iterable
from datetime import date, datetime, timedelta, timezone, tzinfo
from typing import Any
from zoneinfo import ZoneInfo

MOBILE_APP = "mobile_app"
GEOCODED_SUFFIX = "_geocoded_location"
TIME_ZONE_ATTR = "Time Zone"


def _zone(name: Any) -> ZoneInfo | None:
    """A ZoneInfo for an IANA name, or None when the value is not one."""
    if not isinstance(name, str):
        return None
    name = name.strip()
    if not name or "/" not in name and name != "UTC":
        # Rejects "unknown"/"unavailable" and other non-zone states cheaply.
        return None
    try:
        return ZoneInfo(name)
    except (ValueError, KeyError, OSError):
        # ZoneInfoNotFoundError subclasses KeyError; bad paths raise ValueError.
        return None


def phone_devices_for_person(
    trackers: Iterable[str] | None, registry_entries: Iterable[Any]
) -> list[str]:
    """Device ids of a person's Mobile App devices, in the person's tracker order.

    `trackers` is the person entity's device_trackers attribute. Only trackers
    from the Mobile App integration count: they are the devices that can both
    receive notifications and report a geocoded location (BLE, Bermuda, iCloud3
    and router trackers cannot).
    """
    by_entity = {e.entity_id: e for e in registry_entries}
    devices: list[str] = []
    for tracker in trackers or []:
        reg = by_entity.get(tracker)
        if (
            reg is None
            or reg.platform != MOBILE_APP
            or not reg.device_id
            or reg.disabled_by is not None
            or reg.device_id in devices
        ):
            continue
        devices.append(reg.device_id)
    return devices


def pick_geocoded_entity(
    registry_entries: Iterable[Any], device_id: str | None
) -> str | None:
    """The Geocoded Location sensor that belongs to one Mobile App device."""
    if not device_id:
        return None
    for reg in registry_entries:
        if (
            reg.device_id == device_id
            and reg.platform == MOBILE_APP
            and str(reg.unique_id or "").endswith(GEOCODED_SUFFIX)
            and reg.disabled_by is None
        ):
            return reg.entity_id
    return None


def resolve_time_zone(
    raw: Any, last_valid: str | None, default: tzinfo
) -> tuple[tzinfo, str | None]:
    """The zone to use and the (possibly updated) last valid zone name.

    A bad or missing value keeps the last valid zone instead of snapping back to
    Home Assistant's: if the phone's sensor drops out mid-trip, an 08:00 dose
    must not suddenly fire at 08:00 back home. Only with no valid history at all
    does it fall back to `default`.
    """
    zone = _zone(raw)
    if zone is not None:
        return zone, str(raw).strip()
    zone = _zone(last_valid)
    if zone is not None:
        return zone, str(last_valid).strip()
    return default, None


def next_local_occurrence(
    now_utc: datetime, tz: tzinfo, hour: int, minute: int, second: int = 0
) -> datetime:
    """The next instant, strictly after `now_utc`, at which the wall clock in
    `tz` reads hour:minute:second. Returned in UTC.

    Built from local dates rather than by adding 24h, so daylight-saving changes
    behave: a time inside the spring-forward gap still fires that day (shifted
    by the gap), and a time repeated by the fall-back hour fires once.
    """
    local_now = now_utc.astimezone(tz)
    day: date = local_now.date()
    for _ in range(3):
        candidate = datetime(
            day.year, day.month, day.day, hour, minute, second, tzinfo=tz
        ).astimezone(timezone.utc)
        if candidate > now_utc:
            return candidate
        day += timedelta(days=1)
    # Unreachable for real zones (two calendar days always contain the time),
    # but never loop forever.
    return (now_utc + timedelta(days=1)).astimezone(timezone.utc)


class PatientClock:
    """The current time zone of one patient, plus local-time helpers."""

    def __init__(self, default_tz: tzinfo, last_valid: str | None = None) -> None:
        self._default = default_tz
        self._tz, self._last_valid = resolve_time_zone(None, last_valid, default_tz)

    @property
    def tz(self) -> tzinfo:
        return self._tz

    @property
    def last_valid(self) -> str | None:
        """The last zone the phone reported, persisted across restarts."""
        return self._last_valid

    @property
    def time_zone_name(self) -> str:
        return getattr(self._tz, "key", None) or str(self._tz)

    def update(self, raw: Any) -> bool:
        """Apply a newly reported zone. True when the effective zone changed."""
        old = self.time_zone_name
        self._tz, self._last_valid = resolve_time_zone(
            raw, self._last_valid, self._default
        )
        return self.time_zone_name != old

    def reset(self) -> bool:
        """Back to the default zone (a pet returned home). True if it changed."""
        old = self.time_zone_name
        self._tz = self._default
        return self.time_zone_name != old

    def now(self, utc_now: datetime | None = None) -> datetime:
        """The patient's current local time."""
        if utc_now is None:
            utc_now = datetime.now(timezone.utc)
        return utc_now.astimezone(self._tz)

    def local(self, value: datetime) -> datetime:
        """An aware datetime converted to the patient's zone."""
        return value.astimezone(self._tz)

    def today_at(self, utc_now: datetime, hour: int, minute: int) -> datetime:
        """hour:minute on the patient's current local date."""
        local = self.now(utc_now)
        return datetime(
            local.year, local.month, local.day, hour, minute, tzinfo=self._tz
        )


class DailyLocalTrigger:
    """A once-a-day job (the daily reset) on the patient's wall clock.

    Fires at most once per local date. When the patient's zone changes:
    - flying east past the job's time catches up immediately (the reset for the
      new date was jumped over, and yesterday's "given" flags would otherwise
      hide today's doses);
    - flying west after it already ran does not run it again for the same date
      (that would wipe a dose taken in between).

    Pure scheduling logic; clock_runtime.py arms the actual timers.
    """

    def __init__(self, hour: int, minute: int, second: int = 0) -> None:
        self._hms = (hour, minute, second)
        self._last_date: date | None = None

    def _occurrence(self, tz: tzinfo, day: date) -> datetime:
        hour, minute, second = self._hms
        return datetime(
            day.year, day.month, day.day, hour, minute, second, tzinfo=tz
        ).astimezone(timezone.utc)

    def _latest_past_date(self, clock: PatientClock, now_utc: datetime) -> date:
        """The local date of the most recent occurrence at or before now."""
        today = clock.now(now_utc).date()
        if self._occurrence(clock.tz, today) <= now_utc:
            return today
        return today - timedelta(days=1)

    def start(self, clock: PatientClock, now_utc: datetime) -> None:
        """Begin tracking. Today's occurrence, if already past, counts as done:
        it happened before a restart, and repeating it would wipe today."""
        self._last_date = self._latest_past_date(clock, now_utc)

    def next_fire(self, clock: PatientClock, now_utc: datetime) -> datetime:
        """When to arm the next timer (UTC)."""
        hour, minute, second = self._hms
        return next_local_occurrence(now_utc, clock.tz, hour, minute, second)

    def try_fire(self, clock: PatientClock, now_utc: datetime) -> bool:
        """Called when the timer goes off. True when the job should run now."""
        local_date = clock.now(now_utc).date()
        if self._last_date is not None and local_date <= self._last_date:
            return False
        if self._occurrence(clock.tz, local_date) > now_utc:
            return False
        self._last_date = local_date
        return True

    def catch_up(self, clock: PatientClock, now_utc: datetime) -> bool:
        """Called after the zone changed. True when an occurrence was jumped
        over and the job should run now."""
        latest = self._latest_past_date(clock, now_utc)
        if self._last_date is None or latest > self._last_date:
            self._last_date = latest
            return True
        return False


def resolve_scheduled_at(
    day: date,
    hour: int,
    minute: int,
    tz: tzinfo,
    now: datetime,
    frozen: tuple[date, datetime] | None,
) -> tuple[datetime, tuple[date, datetime] | None]:
    """A dose's scheduled moment for medication day `day`, and the freeze state.

    Before the dose is due it follows the patient's current zone, so an 08:00
    dose happens at 08:00 wherever they are. From the moment it is due it is
    frozen for that day: flying west afterwards must not move it back into the
    future and stop the reminders. A freeze from another day is ignored.
    """
    if frozen is not None and frozen[0] == day:
        return frozen[1], frozen
    candidate = datetime(day.year, day.month, day.day, hour, minute, tzinfo=tz)
    if now >= candidate:
        return candidate, (day, candidate)
    return candidate, None
