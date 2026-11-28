"""Linking a patient to a person and phone in the config and options flows."""

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.household_pill_watch.const import (
    CONF_PERSON,
    CONF_PHONE_DEVICE,
    DOMAIN,
)

from .helpers import add_person, add_phone

BASE = {"patient": "Mike", "patient_type": "person", "notify": "mobile_app_mike"}


async def _start(hass: HomeAssistant) -> dict:
    return await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )


async def test_no_person_creates_entry_like_upstream(hass: HomeAssistant) -> None:
    result = await _start(hass)
    result = await hass.config_entries.flow.async_configure(result["flow_id"], BASE)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert CONF_PERSON not in result["options"]
    assert CONF_PHONE_DEVICE not in result["options"]
    assert result["options"]["notify"] == "mobile_app_mike"


async def test_person_with_one_phone_links_it(hass: HomeAssistant) -> None:
    phone = add_phone(hass, "Mike iPhone", "mike_iphone")
    person = add_person(hass, "mike", ["device_tracker.mike_iphone"])
    result = await _start(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {**BASE, CONF_PERSON: person}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["options"][CONF_PERSON] == person
    assert result["options"][CONF_PHONE_DEVICE] == phone


async def test_person_with_several_phones_asks_which(hass: HomeAssistant) -> None:
    add_phone(hass, "Fafnir", "fafnir")
    phone = add_phone(hass, "Mike iPhone", "mike_iphone")
    add_phone(hass, "Mike iPad", "mike_ipad")
    person = add_person(
        hass,
        "mike",
        [
            "device_tracker.fafnir",
            "device_tracker.mike_iphone",
            "device_tracker.mike_ipad",
            "device_tracker.mike_watch",  # BLE tracker: not offered
        ],
    )
    result = await _start(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {**BASE, CONF_PERSON: person}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "phone"
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PHONE_DEVICE: phone}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["options"][CONF_PHONE_DEVICE] == phone


async def test_person_without_a_phone_is_an_error(hass: HomeAssistant) -> None:
    person = add_person(hass, "cat_sitter", [])
    result = await _start(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {**BASE, CONF_PERSON: person}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": "no_phone"}


async def test_options_link_changes_phone(hass: HomeAssistant) -> None:
    old = add_phone(hass, "Old iPhone", "old_iphone")
    new = add_phone(hass, "New iPhone", "new_iphone")
    person = add_person(
        hass, "mike", ["device_tracker.old_iphone", "device_tracker.new_iphone"]
    )
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={"patient": "Mike"},
        options={"doses": [], CONF_PERSON: person, CONF_PHONE_DEVICE: old},
    )
    entry.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"next_step_id": "link"}
    )
    assert result["step_id"] == "link"
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_PERSON: person}
    )
    assert result["step_id"] == "link_phone"
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_PHONE_DEVICE: new}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options[CONF_PHONE_DEVICE] == new
    assert entry.options["doses"] == []  # other options untouched


async def test_options_link_can_unlink(hass: HomeAssistant) -> None:
    phone = add_phone(hass, "Mike iPhone", "mike_iphone")
    person = add_person(hass, "mike", ["device_tracker.mike_iphone"])
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={"patient": "Mike"},
        options={"doses": [], CONF_PERSON: person, CONF_PHONE_DEVICE: phone},
    )
    entry.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"next_step_id": "link"}
    )
    result = await hass.config_entries.options.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert CONF_PERSON not in entry.options
    assert CONF_PHONE_DEVICE not in entry.options


async def test_options_alerts_step_saves_zones_delivery_critical(
    hass: HomeAssistant,
) -> None:
    hass.states.async_set("zone.home", "0", {"friendly_name": "Home"})
    hass.states.async_set("zone.ocean_tower", "0", {"friendly_name": "Ocean Tower"})
    entry = MockConfigEntry(
        domain=DOMAIN, data={"patient": "Mike"}, options={"doses": [], "notify": "x"}
    )
    entry.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"next_step_id": "alerts"}
    )
    assert result["step_id"] == "alerts"
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            "alert_zones": ["zone.home", "zone.ocean_tower"],
            "delivery": "live",
            "critical": False,
            "travel_miles": 120,
        },
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options["alert_zones"] == ["zone.home", "zone.ocean_tower"]
    assert entry.options["delivery"] == "live"
    assert entry.options["critical"] is False
    assert entry.options["travel_miles"] == 120
    assert entry.options["doses"] == []
