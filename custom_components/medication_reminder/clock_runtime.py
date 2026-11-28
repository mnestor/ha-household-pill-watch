"""Home Assistant wiring for the per-patient clock (see patient_clock.py).

One PatientClock per config entry is kept in hass.data while the entry is
loaded, but only for a patient linked to a phone. Entities ask for "now" through
entity_now()/entity_local(), which fall back to Home Assistant's own clock when
the patient has no clock, so unlinked patients and pets behave exactly as
upstream.
"""

from __future__ import annotations

import logging
from collections.abc import Callable
from datetime import datetime, tzinfo
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import (
    async_dispatcher_connect,
    async_dispatcher_send,
)
from homeassistant.helpers.event import (
    async_track_point_in_utc_time,
    async_track_time_change,
)
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .patient_clock import DailyLocalTrigger, PatientClock

_LOGGER = logging.getLogger(__name__)

DATA_CLOCKS = f"{DOMAIN}_clocks"


def signal_tz_changed(entry_id: str) -> str:
    """Dispatcher signal sent when a patient's effective time zone changes."""
    return f"{DOMAIN}_tz_changed_{entry_id}"


def get_clock(hass: Any, entry_id: str | None) -> PatientClock | None:
    """The patient's clock, or None when the patient follows HA's zone."""
    data = getattr(hass, "data", None)
    if not entry_id or not isinstance(data, dict):
        return None
    return data.get(DATA_CLOCKS, {}).get(entry_id)


def entity_entry_id(entity: Any) -> str | None:
    """The config entry an entity belongs to.

    Every entity of this integration sits on the patient's device, whose
    identifier is (DOMAIN, entry_id), so read it from there instead of threading
    the entry id through every constructor.
    """
    info = getattr(entity, "_attr_device_info", None) or {}
    for ident in info.get("identifiers", ()) or ():
        if len(ident) == 2 and ident[0] == DOMAIN:
            return ident[1]
    return None


def patient_now(hass: Any, entry_id: str | None) -> datetime:
    """The patient's current local time."""
    now = dt_util.now()
    clock = get_clock(hass, entry_id)
    return clock.local(now) if clock is not None else now


def patient_local(hass: Any, entry_id: str | None, value: datetime) -> datetime:
    """An aware datetime in the patient's zone."""
    clock = get_clock(hass, entry_id)
    return clock.local(value) if clock is not None else dt_util.as_local(value)


def patient_tz(hass: Any, entry_id: str | None) -> tzinfo:
    """The patient's current zone."""
    clock = get_clock(hass, entry_id)
    return clock.tz if clock is not None else dt_util.DEFAULT_TIME_ZONE


def entity_now(entity: Any) -> datetime:
    return patient_now(getattr(entity, "hass", None), entity_entry_id(entity))


def entity_local(entity: Any, value: datetime) -> datetime:
    return patient_local(getattr(entity, "hass", None), entity_entry_id(entity), value)


def entity_tz(entity: Any) -> tzinfo:
    return patient_tz(getattr(entity, "hass", None), entity_entry_id(entity))


def async_track_patient_time(
    hass: HomeAssistant,
    entry_id: str | None,
    action: Callable[[datetime], Any],
    hour: int,
    minute: int,
    second: int = 0,
) -> Callable[[], None]:
    """Run `action` daily at hour:minute:second on the patient's wall clock.

    Without a patient clock this is exactly async_track_time_change. With one,
    the timer is re-armed when the patient's zone changes, catching up when the
    change jumped over the time and never running twice for one local date.
    `action` must be a callback (all callers are).
    """
    clock = get_clock(hass, entry_id)
    if clock is None:
        return async_track_time_change(
            hass, action, hour=hour, minute=minute, second=second
        )

    trigger = DailyLocalTrigger(hour, minute, second)
    trigger.start(clock, dt_util.utcnow())
    timer: list[Callable[[], None] | None] = [None]

    def _arm() -> None:
        when = trigger.next_fire(clock, dt_util.utcnow())
        timer[0] = async_track_point_in_utc_time(hass, _fired, when)

    @callback
    def _fired(now: datetime) -> None:
        timer[0] = None
        if trigger.try_fire(clock, dt_util.utcnow()):
            action(now)
        _arm()

    @callback
    def _zone_changed() -> None:
        if timer[0] is not None:
            timer[0]()
            timer[0] = None
        now = dt_util.utcnow()
        if trigger.catch_up(clock, now):
            action(now)
        _arm()

    _arm()
    unsub_signal = async_dispatcher_connect(
        hass, signal_tz_changed(entry_id), _zone_changed
    )

    @callback
    def _unsub() -> None:
        unsub_signal()
        if timer[0] is not None:
            timer[0]()
            timer[0] = None

    return _unsub


def entity_track_patient_time(
    entity: Any,
    action: Callable[[datetime], Any],
    hour: int,
    minute: int,
    second: int = 0,
) -> Callable[[], None]:
    """async_track_patient_time for an entity's own patient."""
    return async_track_patient_time(
        entity.hass, entity_entry_id(entity), action, hour, minute, second
    )


@callback
def async_notify_zone_change(hass: HomeAssistant, entry_id: str) -> None:
    """Tell this patient's timers and entities that the zone changed."""
    async_dispatcher_send(hass, signal_tz_changed(entry_id))


def entity_on_zone_change(entity: Any, action: Callable[[], Any]) -> Callable[[], None]:
    """Call `action` whenever the entity's patient changes time zone."""
    return async_dispatcher_connect(
        entity.hass, signal_tz_changed(entity_entry_id(entity)), action
    )
