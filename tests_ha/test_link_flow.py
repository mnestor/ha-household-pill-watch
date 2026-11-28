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
    result = await hass.config_entries.options.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert CONF_PERSON not in entry.options
    assert CONF_PHONE_DEVICE not in entry.options


async def test_configure_is_only_person_and_phone(hass: HomeAssistant) -> None:
    """Everything else, admin setup included, is managed in the panel."""
    entry = MockConfigEntry(
        domain=DOMAIN, data={"patient": "Mike"}, options={"doses": [], "notify": "x"}
    )
    entry.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "link"
    flow = hass.config_entries.options._progress[result["flow_id"]]
    for step in ("settings", "doses", "supplies", "alerts", "pet_care"):
        assert not hasattr(flow, f"async_step_{step}")


async def test_a_pet_is_added_with_its_caretakers_and_no_notify_target(
    hass: HomeAssistant,
) -> None:
    """Whoever looks after a pet (or a person with no login of their own) gets
    the reminders, so naming a notify service is not needed."""
    result = await _start(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            "patient": "Maggie",
            "patient_type": "cat",
            "caretakers": ["person.mike", "person.sonia"],
        },
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY, result
    assert result["options"]["caretakers"] == ["person.mike", "person.sonia"]
    assert result["options"]["notify"] == ""


async def test_someone_has_to_get_the_reminders(hass: HomeAssistant) -> None:
    result = await _start(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"patient": "Maggie", "patient_type": "cat"}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": "nobody_to_remind"}


async def test_a_linked_person_is_reminded_on_their_own_phone_by_default(
    hass: HomeAssistant,
) -> None:
    add_phone(hass, "Mike iPhone", "mike_iphone")
    person = add_person(hass, "mike", ["device_tracker.mike_iphone"])
    result = await _start(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {"patient": "Mike", "patient_type": "person", CONF_PERSON: person},
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY, result
    assert result["options"]["notify"] == "mobile_app_mike_iphone"
