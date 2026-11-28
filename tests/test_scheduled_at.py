"""Dose switches expose `scheduled_at`: today's dose as an exact moment.

Worked out from the zone-free `dose_time` and the patient's current zone, so
any automation can time a reminder by comparing now() against it. It follows the
patient's zone until the dose is due, then stays frozen for the day.
"""

import sys
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock
from zoneinfo import ZoneInfo

import pytest

from entity_test_support import load_entities

PKG = "_medication_entity_test"
UTC = timezone.utc
WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]


@pytest.fixture
def modules():
    with load_entities("switch") as loaded:
        loaded.runtime = sys.modules[PKG + ".clock_runtime"]
        loaded.pc = sys.modules[PKG + ".patient_clock"]
        yield loaded


def make_dose(modules, zone=None, **overrides):
    record = {
        "time": "08:00",
        "meds": "Test med",
        "schedule_type": "weekdays",
        "days": WEEK,
        **overrides,
    }
    entry = SimpleNamespace(entry_id="e1", options={"doses": [record]})
    dose = modules.switch.MedicationDoseSwitch(
        entry, "Test patient", "person", "", 30, 15, "24h", record, {}, AsyncMock()
    )
    clock = None
    if zone is not None:
        clock = modules.pc.PatientClock(zone)
        dose.hass = SimpleNamespace(data={modules.runtime.DATA_CLOCKS: {"e1": clock}})
    return dose, clock


def at_utc(modules, *args):
    modules.clock.now = lambda: datetime(*args, tzinfo=UTC)


def scheduled(dose):
    return dose.extra_state_attributes["scheduled_at"]


def test_without_clock_uses_home_assistant_zone(modules):
    at_utc(modules, 2026, 6, 1, 14, 0)
    dose, _ = make_dose(modules)
    assert scheduled(dose) == "2026-06-01T08:00:00+00:00"


def test_follows_patient_zone_before_due(modules):
    at_utc(modules, 2026, 6, 1, 13, 0)  # 07:00 in Denver (MDT)
    dose, clock = make_dose(modules, ZoneInfo("America/Denver"))
    assert scheduled(dose) == "2026-06-01T08:00:00-06:00"
    clock.update("America/New_York")  # 09:00 there: due, at 08:00 New York
    assert scheduled(dose) == "2026-06-01T08:00:00-04:00"


def test_stays_frozen_after_flying_west(modules):
    at_utc(modules, 2026, 6, 1, 13, 0)  # 09:00 in New York: due since 08:00
    dose, clock = make_dose(modules, ZoneInfo("America/New_York"))
    assert scheduled(dose) == "2026-06-01T08:00:00-04:00"
    clock.update("America/Denver")  # 07:00 there
    assert scheduled(dose) == "2026-06-01T08:00:00-04:00"


def test_freeze_survives_restart(modules):
    at_utc(modules, 2026, 6, 1, 13, 0)
    dose, _ = make_dose(modules, ZoneInfo("America/New_York"))
    attrs = dose.extra_state_attributes
    restarted, clock = make_dose(modules, ZoneInfo("America/Denver"))
    restarted._restore_scheduled(attrs)
    assert scheduled(restarted) == "2026-06-01T08:00:00-04:00"


def test_prn_dose_has_no_scheduled_time(modules):
    at_utc(modules, 2026, 6, 1, 13, 0)
    dose, _ = make_dose(modules, schedule_type="prn")
    assert scheduled(dose) is None


def test_dose_not_due_today_has_no_scheduled_time(modules):
    at_utc(modules, 2026, 6, 1, 13, 0)  # a Monday
    dose, _ = make_dose(modules, days=["tue"])
    assert scheduled(dose) is None


def test_switch_refreshes_on_zone_change_and_every_minute(modules):
    """scheduled_at lives in the state attributes, so the switch must rewrite
    its state when the zone changes (and on a timer, so the freeze happens at
    the due moment even if nothing else writes the state)."""
    connected, intervals, writes = [], [], []
    modules.runtime.async_dispatcher_connect = lambda hass, signal, handler: (
        connected.append((signal, handler)) or (lambda: None)
    )
    modules.switch.async_track_time_interval = lambda hass, action, every: (
        intervals.append((action, every)) or (lambda: None)
    )
    dose, _ = make_dose(modules, ZoneInfo("America/Denver"))
    dose.async_write_ha_state = lambda: writes.append(1)
    dose.async_on_remove = lambda unsub: None
    dose._track_patient_clock()
    ((signal, handler),) = connected
    assert signal.endswith("_tz_changed_e1")
    handler()
    assert len(writes) == 1
    ((action, every),) = intervals
    assert every.total_seconds() == 60
    action(None)
    assert len(writes) == 2
