"""A dose that marks itself: counted at its time, and never a reminder."""

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_capture_events,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.household_pill_watch.const import (
    CONF_ALERT_ZONES,
    CONF_DELIVERY,
    DOMAIN,
    EVENT_DOSE_GIVEN,
)

WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
DOSE = {
    "time": "21:00",
    "meds": "Night pill",
    "schedule_type": "weekdays",
    "days": WEEK,
    "auto_mark": True,
}
SUPPLY = {
    "supply_med": "Night pill",
    "supply_units": 30,
    "supply_per_dose": 1,
    "supply_threshold": 5,
    "supply_refill_to": 30,
}
SWITCH = "switch.mike_9_00_pm_night_pill"
COUNT = "number.mike_night_pill_supply"
PHONE = "mobile_app_mike_iphone"


async def _setup(hass: HomeAssistant, freezer, dose=None) -> MockConfigEntry:
    await hass.config.async_set_time_zone("America/New_York")
    freezer.move_to("2026-11-28 20:59:00-05:00")
    hass.states.async_set("zone.home", "0", {"latitude": 39.13, "longitude": -77.20})
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Mike",
        data={"patient": "Mike"},
        options={
            "doses": [dose or DOSE],
            "supplies": [SUPPLY],
            "notify": PHONE,
            "nag_interval": 10,
            "nag_minutes": 60,
            CONF_ALERT_ZONES: ["zone.home"],
            CONF_DELIVERY: "live",
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _tick(hass: HomeAssistant, freezer, when: str) -> None:
    freezer.move_to(when)
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()


def _left(hass: HomeAssistant) -> float:
    return float(hass.states.get(COUNT).state)


async def test_marks_itself_at_its_time_counts_down_and_sends_nothing(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", PHONE)
    given = async_capture_events(hass, EVENT_DOSE_GIVEN)
    await _setup(hass, freezer)
    assert hass.states.get(SWITCH).state == "off"
    assert _left(hass) == 30
    await _tick(hass, freezer, "2026-11-28 21:00:30-05:00")
    state = hass.states.get(SWITCH)
    assert state.state == "on"
    # Recorded at the dose's own time, not when the check happened to run.
    assert state.attributes["given_at"] == "2026-11-28T21:00:00-05:00"
    assert _left(hass) == 29
    assert [e.data["auto"] for e in given] == [True]
    assert sent == []
    assert hass.states.get("sensor.mike_alerts").attributes["recent"] == []
    # The next day it does so again.
    await _tick(hass, freezer, "2026-11-29 00:01:30-05:00")
    assert hass.states.get(SWITCH).state == "off"
    await _tick(hass, freezer, "2026-11-29 21:00:30-05:00")
    assert hass.states.get(SWITCH).state == "on"
    assert _left(hass) == 28
    assert sent == []


async def test_the_same_dose_without_the_setting_is_reminded_and_not_marked(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", PHONE)
    await _setup(hass, freezer, {**DOSE, "auto_mark": False})
    await _tick(hass, freezer, "2026-11-28 21:00:30-05:00")
    assert hass.states.get(SWITCH).state == "off"
    assert _left(hass) == 30
    assert len(sent) == 1


async def test_an_undo_stands_puts_the_pill_back_and_is_still_silent(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", PHONE)
    await _setup(hass, freezer)
    await _tick(hass, freezer, "2026-11-28 21:00:30-05:00")
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": SWITCH}, blocking=True
    )
    await hass.async_block_till_done()
    assert _left(hass) == 30
    # Not marked again a minute later, and nothing once the window has passed.
    await _tick(hass, freezer, "2026-11-28 21:05:30-05:00")
    await _tick(hass, freezer, "2026-11-28 22:10:30-05:00")
    assert hass.states.get(SWITCH).state == "off"
    assert _left(hass) == 30
    assert sent == []


async def test_a_dose_skipped_ahead_of_time_is_not_marked(
    hass: HomeAssistant, freezer
) -> None:
    await _setup(hass, freezer)
    await hass.services.async_call(
        DOMAIN, "skip_today", {"entity_id": SWITCH}, blocking=True
    )
    await _tick(hass, freezer, "2026-11-28 21:00:30-05:00")
    state = hass.states.get(SWITCH)
    assert state.state == "off"
    assert state.attributes["skipped_today"] is True
    assert _left(hass) == 30


async def test_a_time_that_passed_while_the_entry_was_down_is_caught_up(
    hass: HomeAssistant, freezer
) -> None:
    entry = await _setup(hass, freezer)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    freezer.move_to("2026-11-28 21:40:00-05:00")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 21:41:30-05:00")
    state = hass.states.get(SWITCH)
    assert state.state == "on"
    assert state.attributes["given_at"] == "2026-11-28T21:00:00-05:00"
    assert _left(hass) == 29


async def test_an_undo_survives_a_reload(hass: HomeAssistant, freezer) -> None:
    """Every save in the panel reloads the entry; the dose must not then mark
    itself a second time."""
    entry = await _setup(hass, freezer)
    await _tick(hass, freezer, "2026-11-28 21:00:30-05:00")
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": SWITCH}, blocking=True
    )
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 21:03:30-05:00")
    assert hass.states.get(SWITCH).state == "off"
    assert _left(hass) == 30
