"""Entry setup gives a phone-linked patient their own clock and clock sensors."""

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.household_pill_watch.clock_runtime import DATA_CLOCKS
from custom_components.household_pill_watch.const import (
    CONF_PERSON,
    CONF_PHONE_DEVICE,
    DOMAIN,
)

from .helpers import add_person, add_phone


async def _setup(hass: HomeAssistant, options: dict) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Mike",
        data={"patient": "Mike"},
        options={"doses": [], "notify": "mobile_app_mike", **options},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_unlinked_patient_has_no_clock(hass: HomeAssistant) -> None:
    entry = await _setup(hass, {})
    assert entry.entry_id not in hass.data.get(DATA_CLOCKS, {})
    assert hass.states.get("sensor.mike_local_time") is None


async def test_linked_patient_follows_phone_zone(hass: HomeAssistant) -> None:
    phone = add_phone(hass, "Mike iPhone", "mike_iphone", "America/Denver")
    person = add_person(hass, "mike", ["device_tracker.mike_iphone"])
    entry = await _setup(hass, {CONF_PERSON: person, CONF_PHONE_DEVICE: phone})

    assert hass.data[DATA_CLOCKS][entry.entry_id].time_zone_name == "America/Denver"
    assert hass.states.get("sensor.mike_time_zone").state == "America/Denver"
    local = hass.states.get("sensor.mike_local_time")
    assert local is not None
    assert local.attributes["time_zone"] == "America/Denver"

    # The phone lands in New York.
    hass.states.async_set(
        "sensor.mike_iphone_geocoded_location",
        "New York",
        {"Time Zone": "America/New_York"},
    )
    await hass.async_block_till_done()
    assert hass.states.get("sensor.mike_time_zone").state == "America/New_York"
    assert (
        hass.states.get("sensor.mike_local_time").attributes["time_zone"]
        == "America/New_York"
    )


async def test_bad_zone_keeps_last_valid(hass: HomeAssistant) -> None:
    phone = add_phone(hass, "Mike iPhone", "mike_iphone", "America/Denver")
    person = add_person(hass, "mike", ["device_tracker.mike_iphone"])
    await _setup(hass, {CONF_PERSON: person, CONF_PHONE_DEVICE: phone})
    hass.states.async_set("sensor.mike_iphone_geocoded_location", "unavailable", {})
    await hass.async_block_till_done()
    assert hass.states.get("sensor.mike_time_zone").state == "America/Denver"


async def test_last_valid_zone_survives_reload(hass: HomeAssistant) -> None:
    phone = add_phone(hass, "Mike iPhone", "mike_iphone", "America/Denver")
    person = add_person(hass, "mike", ["device_tracker.mike_iphone"])
    entry = await _setup(hass, {CONF_PERSON: person, CONF_PHONE_DEVICE: phone})
    # The phone's sensor is gone when HA comes back.
    hass.states.async_remove("sensor.mike_iphone_geocoded_location")
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get("sensor.mike_time_zone").state == "America/Denver"
