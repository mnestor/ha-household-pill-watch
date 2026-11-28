"""The entities and daily timers follow the patient's clock when one is set.

Uses the scoped HA doubles from entity_test_support. A patient with no clock in
hass.data must behave exactly as upstream (Home Assistant's own zone).
"""

import sys
from datetime import datetime, timezone
from types import SimpleNamespace
from zoneinfo import ZoneInfo

import pytest

from entity_test_support import State, load_entities

PKG = "_medication_entity_test"
WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
UTC = timezone.utc


@pytest.fixture
def modules():
    with load_entities("binary_sensor") as loaded:
        loaded.runtime = sys.modules[PKG + ".clock_runtime"]
        loaded.pc = sys.modules[PKG + ".patient_clock"]
        yield loaded


def dose_state(time="08:00", nag=15):
    return State(
        "switch.test_med_0800",
        "off",
        {
            "patient": "Test patient",
            "medications": "Test med",
            "dose_time": time,
            "nag_minutes": nag,
            "schedule_type": "weekdays",
            "days": WEEK,
        },
    )


def attention_sensor(modules, zone=None):
    """A Needs-attention sensor for entry 'e1', optionally with a clock."""
    data = {}
    if zone is not None:
        data[modules.runtime.DATA_CLOCKS] = {"e1": modules.pc.PatientClock(zone)}
    hass = SimpleNamespace(
        data=data,
        states=SimpleNamespace(async_all=lambda domain: [dose_state()]),
    )
    sensor = modules.binary_sensor.NeedsAttentionBinarySensor(
        SimpleNamespace(entry_id="e1"), "Test patient", "00:01:00"
    )
    sensor.hass = hass
    return sensor


# The double's clock reads 2026-06-01 14:00 UTC: 10:00 in New York (EDT) and
# 08:00 in Denver (MDT). An 08:00 dose with a 15 minute window is overdue for a
# patient in New York but not yet for one in Denver.


def test_overdue_without_clock_is_unchanged(modules):
    assert attention_sensor(modules).is_on is True


def test_overdue_for_patient_in_new_york(modules):
    assert attention_sensor(modules, ZoneInfo("America/New_York")).is_on is True


def test_not_overdue_for_patient_in_denver(modules):
    assert attention_sensor(modules, ZoneInfo("America/Denver")).is_on is False


def test_entity_now_uses_patient_zone(modules):
    sensor = attention_sensor(modules, ZoneInfo("America/Denver"))
    now = modules.runtime.entity_now(sensor)
    assert now.utcoffset().total_seconds() == -6 * 3600
    assert (now.hour, now.minute) == (8, 0)


def test_entity_entry_id_reads_device_identifier(modules):
    assert modules.runtime.entity_entry_id(attention_sensor(modules)) == "e1"


# --- async_track_patient_time ------------------------------------------------


class Timers:
    """Captures what clock_runtime arms, in place of HA's event helpers."""

    def __init__(self, runtime):
        self.armed = []  # (callback, when_utc)
        self.cancelled = 0
        self.zone_handlers = []
        self.time_change_calls = []
        runtime.async_track_point_in_utc_time = self._point
        runtime.async_dispatcher_connect = self._connect
        runtime.async_track_time_change = self._time_change

    def _point(self, hass, action, when):
        self.armed.append((action, when))

        def cancel():
            self.cancelled += 1

        return cancel

    def _connect(self, hass, signal, handler):
        self.zone_handlers.append((signal, handler))
        return lambda: None

    def _time_change(self, hass, action, **kwargs):
        self.time_change_calls.append(kwargs)
        return lambda: None


def test_track_without_clock_delegates_to_ha(modules):
    timers = Timers(modules.runtime)
    hass = SimpleNamespace(data={})
    modules.runtime.async_track_patient_time(hass, "e1", lambda now: None, 0, 1, 0)
    assert timers.time_change_calls == [{"hour": 0, "minute": 1, "second": 0}]
    assert timers.armed == []


def test_track_flying_east_catches_up_reset_once(modules):
    timers = Timers(modules.runtime)
    clock = modules.pc.PatientClock(ZoneInfo("America/Denver"))
    hass = SimpleNamespace(data={modules.runtime.DATA_CLOCKS: {"e1": clock}})
    # 23:50 Nov 28 in Denver.
    modules.clock.utcnow = lambda: datetime(2026, 11, 29, 6, 50, tzinfo=UTC)
    fired = []
    modules.runtime.async_track_patient_time(hass, "e1", fired.append, 0, 1, 0)
    assert timers.armed[-1][1] == datetime(2026, 11, 29, 7, 1, tzinfo=UTC)

    # Land in New York (already 01:50 Nov 29) and the phone reports it.
    clock.update("America/New_York")
    signal, handler = timers.zone_handlers[0]
    assert signal.endswith("_tz_changed_e1")
    handler()
    assert len(fired) == 1  # the jumped-over reset runs now
    assert timers.cancelled == 1  # the Denver timer was dropped
    assert timers.armed[-1][1] == datetime(2026, 11, 30, 5, 1, tzinfo=UTC)

    handler()  # a repeat report changes nothing
    assert len(fired) == 1


def test_track_timer_does_not_rerun_same_local_date(modules):
    timers = Timers(modules.runtime)
    clock = modules.pc.PatientClock(ZoneInfo("America/New_York"))
    hass = SimpleNamespace(data={modules.runtime.DATA_CLOCKS: {"e1": clock}})
    modules.clock.utcnow = lambda: datetime(2026, 11, 29, 5, 0, tzinfo=UTC)
    fired = []
    modules.runtime.async_track_patient_time(hass, "e1", fired.append, 0, 1, 0)

    # 00:01 New York: the reset runs.
    action, when = timers.armed[-1]
    modules.clock.utcnow = lambda: when
    action(when)
    assert len(fired) == 1

    # Fly west; Denver's 00:01 Nov 29 arrives later but the day already reset.
    clock.update("America/Denver")
    modules.clock.utcnow = lambda: datetime(2026, 11, 29, 5, 5, tzinfo=UTC)
    timers.zone_handlers[0][1]()
    action, when = timers.armed[-1]
    assert when == datetime(2026, 11, 29, 7, 1, tzinfo=UTC)
    modules.clock.utcnow = lambda: when
    action(when)
    assert len(fired) == 1
    assert timers.armed[-1][1] == datetime(2026, 11, 30, 7, 1, tzinfo=UTC)
