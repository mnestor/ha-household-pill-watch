"""Security hardening: strict input, caretaker changes, voice assistants,
diagnostics and reminder text."""

import json

import pytest
from homeassistant.components.homeassistant.exposed_entities import (
    async_expose_entity,
    async_should_expose,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.household_pill_watch.const import DOMAIN
from custom_components.household_pill_watch.diagnostics import (
    async_get_config_entry_diagnostics,
)

from .test_panel_api import _client, _household

WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
LONG = "x" * 20000
GOOD_DOSE = {"time": "08:00", "meds": "Aspirin", "schedule_type": "weekdays"}
GOOD_SUPPLY = {
    "supply_med": "Aspirin",
    "supply_units": 30,
    "supply_per_dose": 1,
    "supply_threshold": 5,
    "supply_refill_to": 30,
}

BAD = [
    # A number Home Assistant cannot store breaks the save of every entry.
    ("dose/save", {"dose": {**GOOD_DOSE, "dose_units": 1e30}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "dose_units": -1}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "dose_units": True}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "meds": ["Aspirin"]}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "meds": 5}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "meds": LONG}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "schedule_type": "sometimes"}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "days": ["someday"]}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "days": "mon"}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "anchor_date": "banana"}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "end_date": "2026-13-45"}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "amounts": {"Aspirin": 1e30}}}),
    ("dose/save", {"dose": {**GOOD_DOSE, "amounts": ["Aspirin"]}}),
    (
        "dose/save",
        {"dose": {**GOOD_DOSE, "schedule_type": "relative", "relative_count": 500}},
    ),
    (
        "dose/save",
        {
            "dose": {
                **GOOD_DOSE,
                "schedule_type": "relative",
                "relative_offset_hours": 1e9,
            }
        },
    ),
    (
        "dose/save",
        {"dose": {**GOOD_DOSE, "schedule_type": "interval", "interval_days": 0}},
    ),
    (
        "dose/save",
        {"dose": {**GOOD_DOSE, "schedule_type": "cycle", "cycle_on": 100000}},
    ),
    (
        "dose/save",
        {"dose": {**GOOD_DOSE, "schedule_type": "monthly", "month_days": [99]}},
    ),
    (
        "dose/save",
        {"dose": {**GOOD_DOSE, "schedule_type": "prn", "max_per_day": 1e12}},
    ),
    ("supply/save", {"supply": {**GOOD_SUPPLY, "supply_units": 1e30}}),
    ("supply/save", {"supply": {**GOOD_SUPPLY, "supply_units": -5}}),
    ("supply/save", {"supply": {**GOOD_SUPPLY, "supply_per_dose": "lots"}}),
    ("supply/save", {"supply": {**GOOD_SUPPLY, "supply_unit": LONG}}),
    ("supply/save", {"supply": {**GOOD_SUPPLY, "supply_cost": 1e30}}),
    ("supply/save", {"supply": {**GOOD_SUPPLY, "supply_refills": 1e30}}),
    ("supply/refill", {"med": "Aspirin", "amount": True}),
    ("supply/refill", {"med": LONG}),
    ("medication/save", {"medication": {"med_name": LONG}}),
    ("medication/save", {"medication": {"med_name": 7}}),
    ("medication/save", {"medication": {"med_name": "New, one"}}),
    ("medication/save", {"medication": {"med_name": "Aspirin", "dosage": LONG}}),
    ("medication/save", {"medication": {"med_name": "Aspirin", "prescriber": 12}}),
    (
        "medication/save",
        {
            "medication": {
                "med_name": "Aspirin",
                "as_needed": {"on": True, "max_per_day": 1e9},
            }
        },
    ),
    (
        "medication/save",
        {"medication": {"med_name": "Aspirin", "as_needed": {"on": True, "amount": 0}}},
    ),
    ("medication/save", {"medication": {"med_name": "Aspirin"}, "rename_from": LONG}),
    # A string of medications used to be split into single letters.
    ("group/save", {"group": {"name": "Morning", "meds": "Aspirin"}}),
    ("group/save", {"group": {"name": "Morning", "meds": [5]}}),
    ("group/save", {"group": {"name": LONG, "meds": ["Aspirin"]}}),
    ("group/save", {"group": {"name": "Morning", "meds": ["Aspirin"] * 500}}),
    (
        "group/save",
        {"group": {"name": "Morning", "meds": ["Aspirin"], "amounts": {"Aspirin": -1}}},
    ),
    ("group/remove", {"name": LONG}),
    ("medication/remove", {"name": LONG}),
    ("supply/remove", {"med": LONG}),
    ("settings/update", {"settings": {"watch_device": LONG}}),
    ("settings/update", {"settings": {"alert_zones": ["zone.home"] * 500}}),
    ("setup/save", {"setup": {"notify": LONG}}),
]


async def _with_aspirin(hass, hass_ws_client):
    users, entries = await _household(hass)
    admin = await _client(hass, hass_ws_client, users["admin"])
    entry = entries["Mike"]
    for command, payload in (
        ("medication/save", {"medication": {"med_name": "Aspirin"}}),
        ("supply/save", {"supply": GOOD_SUPPLY}),
    ):
        msg = await admin.call(command, entry_id=entry.entry_id, **payload)
        assert msg["success"], msg
        await hass.async_block_till_done()
    return users, entries, admin, entry


@pytest.mark.parametrize(("command", "payload"), BAD)
async def test_bad_input_is_refused_and_nothing_is_saved(
    hass: HomeAssistant, hass_ws_client, command: str, payload: dict
) -> None:
    _users, _entries, admin, entry = await _with_aspirin(hass, hass_ws_client)
    before = json.dumps(dict(entry.options), sort_keys=True)
    msg = await admin.call(command, entry_id=entry.entry_id, **payload)
    await hass.async_block_till_done()
    assert not msg["success"], msg
    assert msg["error"]["code"] == "invalid_format", msg
    assert json.dumps(dict(entry.options), sort_keys=True) == before


async def test_good_input_still_saves_and_extra_keys_are_dropped(
    hass: HomeAssistant, hass_ws_client
) -> None:
    _users, _entries, admin, entry = await _with_aspirin(hass, hass_ws_client)
    dose = {
        **GOOD_DOSE,
        "time": "08:00:00",  # the time picker sends seconds
        "days": WEEK,
        "dose_units": 1,
        "amounts": {"Aspirin": 2},
        "id": "sneaky",
        "anything": LONG,
    }
    msg = await admin.call("dose/save", entry_id=entry.entry_id, dose=dose)
    assert msg["success"], msg
    saved = msg["result"]["doses"][0]
    assert saved["time"] == "08:00"
    assert saved["amounts"] == {"Aspirin": 2}
    assert saved["id"] != "sneaky"
    assert "anything" not in saved
    # Numbers that arrive as text from a form are still numbers.
    msg = await admin.call(
        "supply/save",
        entry_id=entry.entry_id,
        supply={**GOOD_SUPPLY, "supply_units": "45", "supply_per_dose": "0.5"},
    )
    assert msg["success"], msg
    assert msg["result"]["supplies"][0]["supply_units"] == 45
    assert msg["result"]["supplies"][0]["supply_per_dose"] == 0.5


async def test_one_person_cannot_hold_endless_medications(
    hass: HomeAssistant, hass_ws_client
) -> None:
    from custom_components.household_pill_watch.validation import MAX_MEDICATIONS

    _users, _entries, admin, entry = await _with_aspirin(hass, hass_ws_client)
    full = [{"med_name": f"Med {n}"} for n in range(MAX_MEDICATIONS)]
    hass.config_entries.async_update_entry(
        entry, options={**entry.options, "medications": full}
    )
    await hass.async_block_till_done()
    msg = await admin.call(
        "medication/save", entry_id=entry.entry_id, medication={"med_name": "Another"}
    )
    assert not msg["success"]
    assert msg["error"]["code"] == "invalid_format"
    # Editing one that is already there is still allowed.
    msg = await admin.call(
        "medication/save",
        entry_id=entry.entry_id,
        medication={"med_name": "Med 1", "strength": "5 mg"},
    )
    assert msg["success"], msg


# --- caretakers are an administrator's decision -----------------------------------


async def test_a_caretaker_cannot_change_who_the_caretakers_are(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    cat = entries["Whiskers"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])  # a caretaker
    for command, payload in (
        ("settings/update", {"settings": {"caretakers": ["person.mike"]}}),
        ("settings/update", {"settings": {"caretakers": None}}),
        ("settings/update", {"settings": {"travels_with": "person.mike"}}),
        (
            "alerts/save",
            {"settings": {"caretakers": ["person.mike"]}, "reminder": {}},
        ),
    ):
        msg = await sonia.call(command, entry_id=cat.entry_id, **payload)
        assert not msg["success"], (command, payload)
        assert msg["error"]["code"] == "unauthorized"
    assert cat.options["caretakers"] == ["person.sonia"]
    assert "travels_with" not in cat.options
    # Their own alert settings are still theirs to change.
    msg = await sonia.call(
        "settings/update", entry_id=cat.entry_id, settings={"delivery": "live"}
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    admin = await _client(hass, hass_ws_client, users["admin"])
    msg = await admin.call(
        "settings/update",
        entry_id=cat.entry_id,
        settings={"caretakers": ["person.sonia", "person.mike"]},
    )
    assert msg["success"], msg
    assert cat.options["caretakers"] == ["person.sonia", "person.mike"]


# --- voice assistants ---------------------------------------------------------------

ASSISTANTS = ("conversation", "cloud.alexa", "cloud.google_assistant")


async def _voice_entry(hass: HomeAssistant, **options) -> MockConfigEntry:
    assert await async_setup_component(hass, "homeassistant", {})
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Mike",
        data={"patient": "Mike"},
        options={
            "doses": [{**GOOD_DOSE, "days": WEEK}],
            "notify": "x",
            "pause_switches": True,
            **options,
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _ids(hass: HomeAssistant, entry: MockConfigEntry) -> tuple[str, list[str]]:
    """The dose switch, and every other entity of this person."""
    entities = er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
    dose = next(
        e.entity_id
        for e in entities
        if e.domain == "switch"
        and "aspirin" in e.entity_id
        and "pause" not in str(e.unique_id)
    )
    others = [e.entity_id for e in entities if e.entity_id != dose]
    assert any(o.startswith("switch.") for o in others)  # skip next, pause
    return dose, others


async def test_nothing_is_exposed_to_voice_assistants_by_default(
    hass: HomeAssistant,
) -> None:
    entry = await _voice_entry(hass)
    dose, others = _ids(hass, entry)
    for assistant in ASSISTANTS:
        assert not async_should_expose(hass, assistant, dose), assistant
        for other in others:
            assert not async_should_expose(hass, assistant, other), other


async def test_the_voice_switch_exposes_dose_switches_only(hass: HomeAssistant) -> None:
    entry = await _voice_entry(hass, voice_assistants=True)
    dose, others = _ids(hass, entry)
    for assistant in ASSISTANTS:
        assert async_should_expose(hass, assistant, dose), assistant
        for other in others:
            assert not async_should_expose(hass, assistant, other), other
    # Turning it off hides the doses again.
    hass.config_entries.async_update_entry(
        entry, options={**entry.options, "voice_assistants": False}
    )
    await hass.async_block_till_done()
    assert not async_should_expose(hass, "conversation", dose)


async def test_a_choice_made_in_home_assistant_survives_a_reload(
    hass: HomeAssistant,
) -> None:
    entry = await _voice_entry(hass)
    dose, others = _ids(hass, entry)
    supply_or_sensor = next(o for o in others if o.startswith("sensor."))
    async_expose_entity(hass, "conversation", supply_or_sensor, True)
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert async_should_expose(hass, "conversation", supply_or_sensor)
    assert not async_should_expose(hass, "conversation", dose)


async def test_voice_is_part_of_setup(hass: HomeAssistant, hass_ws_client) -> None:
    users, entries = await _household(hass)
    admin = await _client(hass, hass_ws_client, users["admin"])
    entry = entries["Mike"]
    detail = await admin.call("patient", entry_id=entry.entry_id)
    assert detail["result"]["setup"]["voice_assistants"] is False
    msg = await admin.call(
        "setup/save", entry_id=entry.entry_id, setup={"voice_assistants": True}
    )
    assert msg["success"], msg
    assert msg["result"]["voice_assistants"] is True


# --- diagnostics ----------------------------------------------------------------------


async def test_diagnostics_name_nobody_and_no_medication(hass: HomeAssistant) -> None:
    hass.states.async_set("person.sonia", "home", {})
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Whiskers",
        data={"patient": "Whiskers"},
        options={
            "patient_type": "cat",
            "notify": "mobile_app_sonia_iphone",
            "caretakers": ["person.sonia"],
            "travels_with": "person.sonia",
            "alert_zones": ["zone.cottage"],
            "watch_device": "abc123device",
            "doses": [
                {
                    "time": "08:00",
                    "meds": "Morning pack, Bupropion",
                    "schedule_type": "weekdays",
                    "days": WEEK,
                    "amounts": {"Bupropion": 2},
                }
            ],
            "groups": [
                {
                    "name": "Morning pack",
                    "meds": ["Thyroxine"],
                    "amounts": {"Thyroxine": 1},
                }
            ],
            "supplies": [{**GOOD_SUPPLY, "supply_med": "Bupropion"}],
            "medications": [
                {
                    "med_name": "Bupropion",
                    "prescriber": "Dr Zhivago",
                    "prescribed_for": "Secretthing",
                    "strength": "150 mg",
                },
                {"med_name": "Thyroxine"},
            ],
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    dump = await async_get_config_entry_diagnostics(hass, entry)
    text = json.dumps(dump).lower()
    for secret in (
        "whiskers",
        "sonia",
        "bupropion",
        "thyroxine",
        "morning pack",
        "morning_pack",
        "zhivago",
        "secretthing",
        "cottage",
        "abc123device",
    ):
        assert secret not in text, secret
    # What support needs is still there: the shape of the schedule.
    dose = dump["options"]["doses"][0]
    assert dose["time"] == "08:00"
    assert dose["meds"] == "group_1, medication_1"
    assert dump["options"]["groups"][0]["meds"] == ["medication_2"]
    assert dump["options"]["supplies"][0]["supply_med"] == "medication_1"
    assert dump["options"]["supplies"][0]["supply_units"] == 30
    assert dump["options"]["patient_type"] == "cat"
    assert any(e["domain"] == "switch" for e in dump["entities"])


async def test_the_notify_service_can_be_set_to_nothing(
    hass: HomeAssistant, hass_ws_client
) -> None:
    # A pet reminded through its caretakers needs no notify service, and one
    # left in place would broadcast again if the caretakers were ever removed.
    users, entries = await _household(hass)
    cat = entries["Whiskers"]
    assert cat.options["notify"] == "x"
    admin = await _client(hass, hass_ws_client, users["admin"])
    msg = await admin.call("setup/save", entry_id=cat.entry_id, setup={"notify": ""})
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert cat.options["notify"] == ""
    assert msg["result"]["notify"] == ""
    detail = await admin.call("patient", entry_id=cat.entry_id)
    assert detail["result"]["setup"]["notify"] == ""
