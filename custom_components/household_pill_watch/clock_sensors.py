"""Per-patient Local time and Time zone sensors (fork feature).

Only for a patient whose doses follow a phone (see patient_clock.py). Local time
reads like the old command-line time sensor ("HH:MM:00", weekday as %w), so
other automations can use the patient's own clock; Time zone shows which zone
the doses are currently on.
"""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.event import async_track_time_change

from .clock_runtime import (
    entity_entry_id,
    entity_now,
    entity_on_zone_change,
    get_clock,
)
from .const import DOMAIN


def clock_sensors(
    hass: HomeAssistant, entry: ConfigEntry, patient: str
) -> list[SensorEntity]:
    """The clock sensors for a patient, or none when they follow HA's zone."""
    if get_clock(hass, entry.entry_id) is None:
        return []
    return [
        PatientLocalTimeSensor(entry, patient),
        PatientTimeZoneSensor(entry, patient),
    ]


class _PatientClockSensor(SensorEntity):
    _attr_should_poll = False
    _attr_has_entity_name = True
    _key = ""
    _label = ""

    def __init__(self, entry: ConfigEntry, patient: str) -> None:
        self._attr_name = self._label
        self._attr_unique_id = f"{entry.entry_id}_{self._key}"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, entry.entry_id)},
            "name": patient,
            "manufacturer": "Household Pill Watch",
        }

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self._start_tracking()

    @callback
    def _start_tracking(self) -> None:
        self.async_on_remove(entity_on_zone_change(self, self._refresh))

    @callback
    def _refresh(self, *_args: Any) -> None:
        self.async_write_ha_state()


class PatientLocalTimeSensor(_PatientClockSensor):
    """The patient's wall-clock time, updated on the minute."""

    _key = "local_time"
    _label = "Local time"
    _attr_icon = "mdi:clock-outline"

    @property
    def native_value(self) -> str:
        return entity_now(self).strftime("%H:%M:00")

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        now = entity_now(self)
        offset = now.strftime("%z")  # e.g. -0600
        return {
            "weekday": now.strftime("%w"),
            "date": now.date().isoformat(),
            "time_zone": getattr(now.tzinfo, "key", None) or str(now.tzinfo),
            "utc_offset": f"{offset[:3]}:{offset[3:]}" if offset else None,
        }

    @callback
    def _start_tracking(self) -> None:
        super()._start_tracking()
        # Every zone in use is offset by whole minutes, so HA's minute boundary
        # is the patient's too.
        self.async_on_remove(
            async_track_time_change(self.hass, self._refresh, second=0)
        )


class PatientTimeZoneSensor(_PatientClockSensor):
    """The time zone the patient's doses are on."""

    _key = "time_zone"
    _label = "Time zone"
    _attr_icon = "mdi:earth"

    @property
    def native_value(self) -> str | None:
        clock = get_clock(self.hass, entity_entry_id(self))
        return clock.time_zone_name if clock is not None else None
