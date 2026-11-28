"""Step 2 in a real HA: per-dose Skip buttons (watch buttons) and Skip next."""

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.household_pill_watch.const import (
    CONF_PERSON,
    CONF_PHONE_DEVICE,
    DOMAIN,
)

from .helpers import add_person, add_phone

DOSE = {
    "time": "20:00",
    "meds": "Evening pills",
    "schedule_type": "weekdays",
    "days": ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
}


async def _setup(hass: HomeAssistant, linked: bool) -> MockConfigEntry:
    options = {"doses": [DOSE], "notify": "mobile_app_mike"}
    if linked:
        phone = add_phone(hass, "Mike iPhone", "mike_iphone", "America/New_York")
        person = add_person(hass, "mike", ["device_tracker.mike_iphone"])
        options.update({CONF_PERSON: person, CONF_PHONE_DEVICE: phone})
    entry = MockConfigEntry(
        domain=DOMAIN, title="Mike", data={"patient": "Mike"}, options=options
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _entity(hass: HomeAssistant, domain: str, unique_id: str) -> str | None:
    return er.async_get(hass).async_get_entity_id(domain, DOMAIN, unique_id)


async def test_linked_patient_gets_skip_button_that_skips_the_dose(
    hass: HomeAssistant,
) -> None:
    entry = await _setup(hass, linked=True)
    button = _entity(hass, "button", f"{entry.entry_id}_skiptoday_20_00_evening_pills")
    dose = _entity(hass, "switch", f"{entry.entry_id}_20_00_evening_pills")
    assert button and dose
    await hass.services.async_call(
        "button", "press", {"entity_id": button}, blocking=True
    )
    await hass.async_block_till_done()
    state = hass.states.get(dose)
    assert state.state == "off"
    assert state.attributes["skipped_today"] is True


async def test_unlinked_patient_has_no_skip_button(hass: HomeAssistant) -> None:
    entry = await _setup(hass, linked=False)
    assert (
        _entity(hass, "button", f"{entry.entry_id}_skiptoday_20_00_evening_pills")
        is None
    )


async def test_skip_next_switch_exists_and_toggles(hass: HomeAssistant) -> None:
    entry = await _setup(hass, linked=False)
    skip = _entity(hass, "switch", f"{entry.entry_id}_skip_next")
    assert skip
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": skip}, blocking=True
    )
    await hass.async_block_till_done()
    state = hass.states.get(skip)
    assert state.state == "on"
    assert state.attributes["target_dose_time"] == "20:00"
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": skip}, blocking=True
    )
    await hass.async_block_till_done()
    assert hass.states.get(skip).state == "off"


async def test_removed_extras_create_nothing(hass: HomeAssistant) -> None:
    """The pill-box plan and the per-medication skip buttons are gone: even an
    entry that still has their old options set gets no entities for them."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Pat",
        data={"patient": "Pat"},
        options={
            "doses": [
                {
                    "time": "08:00",
                    "meds": "Keppra & Vitamin D",
                    "schedule_type": "weekdays",
                    "days": ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
                }
            ],
            "notify": "x",
            "plan_view": True,
            "skip_buttons": True,
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    ids = [
        e.unique_id
        for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
    ]
    assert ids  # the dose itself is there
    assert not [i for i in ids if "plan" in i or "skipbtn" in i]


async def test_entities_the_integration_no_longer_creates_are_removed(
    hass: HomeAssistant,
) -> None:
    """Left behind by a removed feature (or anything else): gone at the next
    start. Ones the user disabled, and everything still in use, stay."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Pat",
        data={"patient": "Pat"},
        options={
            "doses": [
                {
                    "time": "08:00",
                    "meds": "Keppra",
                    "schedule_type": "weekdays",
                    "days": ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
                }
            ],
            "notify": "x",
        },
    )
    entry.add_to_hass(hass)
    reg = er.async_get(hass)
    eid = entry.entry_id
    plan = reg.async_get_or_create(
        "sensor",
        DOMAIN,
        f"{eid}_plan",
        config_entry=entry,
        suggested_object_id="pat_plan",
    )
    offset = reg.async_get_or_create(
        "number", DOMAIN, f"{eid}_planoffset", config_entry=entry
    )
    kept_disabled = reg.async_get_or_create(
        "switch",
        DOMAIN,
        f"{eid}_08_00_keppra",
        config_entry=entry,
        disabled_by=er.RegistryEntryDisabler.USER,
    )
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert reg.async_get(plan.entity_id) is None
    assert reg.async_get(offset.entity_id) is None
    assert reg.async_get(kept_disabled.entity_id) is not None
    live = [
        e for e in er.async_entries_for_config_entry(reg, eid) if e.disabled_by is None
    ]
    assert live and all(hass.states.get(e.entity_id) is not None for e in live)
    assert all(
        not hass.states.get(e.entity_id).attributes.get("restored") for e in live
    )
