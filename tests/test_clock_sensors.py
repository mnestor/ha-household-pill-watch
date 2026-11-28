"""Per-patient Local time and Time zone sensors (fork).

Created only for a patient whose doses follow a phone. Local time is a drop-in
for the old command-line `sensor.mike_time` ("HH:MM:00", weekday as %w) for
other automations; Time zone shows which zone the doses are on.
"""

import sys
from datetime import timezone
from types import SimpleNamespace
from zoneinfo import ZoneInfo

import pytest

from entity_test_support import load_entities

PKG = "_medication_entity_test"
UTC = timezone.utc


@pytest.fixture
def modules():
    with load_entities("sensor") as loaded:
        loaded.runtime = sys.modules[PKG + ".clock_runtime"]
        loaded.pc = sys.modules[PKG + ".patient_clock"]
        loaded.cs = sys.modules[PKG + ".clock_sensors"]
        yield loaded


def make(modules, cls, zone="America/Denver"):
    clock = modules.pc.PatientClock(ZoneInfo(zone))
    entity = cls(SimpleNamespace(entry_id="e1"), "Mike")
    entity.hass = SimpleNamespace(data={modules.runtime.DATA_CLOCKS: {"e1": clock}})
    return entity, clock


def test_clock_sensors_only_for_phone_linked_patients(modules):
    linked = SimpleNamespace(
        data={modules.runtime.DATA_CLOCKS: {"e1": modules.pc.PatientClock(UTC)}}
    )
    unlinked = SimpleNamespace(data={})
    entry = SimpleNamespace(entry_id="e1")
    assert len(modules.cs.clock_sensors(linked, entry, "Mike")) == 2
    assert modules.cs.clock_sensors(unlinked, entry, "Mike") == []


def test_local_time_matches_old_time_sensor_format(modules):
    # Double's clock: 2026-06-01 14:00 UTC = Monday 08:00 in Denver (MDT).
    sensor, _ = make(modules, modules.cs.PatientLocalTimeSensor)
    assert sensor.native_value == "08:00:00"
    attrs = sensor.extra_state_attributes
    assert attrs["weekday"] == "1"  # %w, like the old sensor.mike_day
    assert attrs["date"] == "2026-06-01"
    assert attrs["time_zone"] == "America/Denver"
    assert attrs["utc_offset"] == "-06:00"


def test_local_time_follows_zone_change(modules):
    sensor, clock = make(modules, modules.cs.PatientLocalTimeSensor)
    clock.update("America/New_York")
    assert sensor.native_value == "10:00:00"


def test_local_time_ids_and_device(modules):
    sensor, _ = make(modules, modules.cs.PatientLocalTimeSensor)
    assert sensor._attr_unique_id == "e1_local_time"
    assert sensor._attr_name == "Local time"
    assert ("household_pill_watch", "e1") in sensor._attr_device_info["identifiers"]


def test_time_zone_sensor(modules):
    sensor, clock = make(modules, modules.cs.PatientTimeZoneSensor)
    assert sensor.native_value == "America/Denver"
    assert sensor._attr_unique_id == "e1_time_zone"
    clock.update("America/New_York")
    assert sensor.native_value == "America/New_York"


def test_sensors_update_on_minute_and_zone_change(modules):
    connected, minutes = [], []
    modules.runtime.async_dispatcher_connect = lambda hass, signal, handler: (
        connected.append(handler) or (lambda: None)
    )
    modules.cs.async_track_time_change = lambda hass, action, **kw: (
        minutes.append((action, kw)) or (lambda: None)
    )
    local, _ = make(modules, modules.cs.PatientLocalTimeSensor)
    zone, _ = make(modules, modules.cs.PatientTimeZoneSensor)
    writes = []
    for entity in (local, zone):
        entity.async_write_ha_state = lambda: writes.append(1)
        entity.async_on_remove = lambda unsub: None
        entity._start_tracking()
    assert len(connected) == 2  # both refresh on a zone change
    assert len(minutes) == 1 and minutes[0][1] == {"second": 0}  # local only
    minutes[0][0](None)
    for handler in connected:
        handler()
    assert len(writes) == 3
