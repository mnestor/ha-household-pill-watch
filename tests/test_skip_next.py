"""Step 2 entities: dose deadline/missed attributes and the Skip-next switch."""

import asyncio
import sys
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock
from zoneinfo import ZoneInfo

import pytest

from entity_test_support import load_entities

PKG = "_medication_entity_test"
run = asyncio.run
UTC = timezone.utc
NY = ZoneInfo("America/New_York")
WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]


@pytest.fixture
def modules():
    with load_entities("switch") as loaded:
        loaded.runtime = sys.modules[PKG + ".clock_runtime"]
        loaded.pc = sys.modules[PKG + ".patient_clock"]
        yield loaded


def at_ny(modules, h, m=0, day=28):
    """Freeze the doubles' clock at a New York wall time (EST, UTC-5)."""
    when = datetime(2026, 11, day, h, m, tzinfo=NY).astimezone(UTC)
    modules.clock.now = lambda: when
    modules.clock.utcnow = lambda: when


def household(modules, nag=240):
    clock = modules.pc.PatientClock(NY)
    hass = SimpleNamespace(
        data={modules.runtime.DATA_CLOCKS: {"e1": clock}},
        async_create_task=lambda coro: coro.close(),
        bus=SimpleNamespace(async_fire=lambda *args, **kwargs: None),
    )
    doses = []
    for time in ("08:00", "20:00"):
        record = {
            "time": time,
            "meds": "Pills " + time,
            "schedule_type": "weekdays",
            "days": WEEK,
        }
        entry = SimpleNamespace(entry_id="e1", options={"doses": [record]})
        dose = modules.switch.MedicationDoseSwitch(
            entry, "Mike", "person", "", nag, 10, "24h", record, {}, AsyncMock()
        )
        dose.hass = hass
        dose.entity_id = "switch.pills_" + time.replace(":", "")
        doses.append(dose)
    skip = modules.switch.SkipNextSwitch(SimpleNamespace(entry_id="e1"), "Mike", doses)
    skip.hass = hass
    return doses, skip


# --- deadline / missed ----------------------------------------------------------


def test_dose_exposes_deadline(modules):
    at_ny(modules, 9)
    (morning, _), _ = household(modules)
    attrs = morning.extra_state_attributes
    assert attrs["deadline_at"] == "2026-11-28T12:00:00-05:00"
    assert attrs["missed"] is False


def test_dose_missed_after_deadline(modules):
    at_ny(modules, 12, 0)
    (morning, _), _ = household(modules)
    assert morning.extra_state_attributes["missed"] is True


def test_given_dose_not_missed(modules):
    at_ny(modules, 13)
    (morning, _), _ = household(modules)
    morning._attr_is_on = True
    assert morning.extra_state_attributes["missed"] is False


# --- Skip next --------------------------------------------------------------------


def test_skip_next_later_today_skips_it_now(modules):
    at_ny(modules, 9)
    (morning, evening), skip = household(modules)
    run(skip.async_turn_on())
    assert skip.is_on is True
    assert evening._skipped_today is True
    assert morning._skipped_today is False
    attrs = skip.extra_state_attributes
    assert attrs["target_dose_time"] == "20:00"
    assert attrs["target_date"] == "2026-11-28"


def test_skip_next_tomorrow_waits_for_the_reset(modules):
    at_ny(modules, 21)
    (morning, _), skip = household(modules)
    run(skip.async_turn_on())
    assert skip.extra_state_attributes["target_date"] == "2026-11-29"
    assert morning._skipped_today is False  # today's morning is not touched

    # Daily reset at 00:01 on the 29th clears the day, then the skip applies.
    at_ny(modules, 0, 1, day=29)
    morning.reset_given()
    run(skip.async_apply_pending())
    assert morning._skipped_today is True
    assert skip.is_on is True  # still on until 08:00 passes


def test_skip_next_turns_off_after_target_time(modules):
    at_ny(modules, 9)
    (_, evening), skip = household(modules)
    run(skip.async_turn_on())
    at_ny(modules, 20, 1)
    skip.refresh()
    assert skip.is_on is False
    assert evening._skipped_today is True  # the skip itself stands


def test_turning_off_before_target_cancels_the_skip(modules):
    at_ny(modules, 9)
    (_, evening), skip = household(modules)
    run(skip.async_turn_on())
    run(skip.async_turn_off())
    assert skip.is_on is False
    assert evening._skipped_today is False


def test_skip_next_survives_restart(modules):
    at_ny(modules, 21)
    (_, _), skip = household(modules)
    run(skip.async_turn_on())
    attrs = dict(skip.extra_state_attributes)
    (morning, _), restarted = household(modules)
    restarted._restore(attrs)
    assert restarted.is_on is True
    at_ny(modules, 0, 1, day=29)
    morning.reset_given()
    run(restarted.async_apply_pending())
    assert morning._skipped_today is True


def test_skip_next_with_nothing_scheduled_stays_off(modules):
    at_ny(modules, 9)
    skip = modules.switch.SkipNextSwitch(SimpleNamespace(entry_id="e1"), "Mike", [])
    skip.hass = SimpleNamespace(data={})
    run(skip.async_turn_on())
    assert skip.is_on is False
