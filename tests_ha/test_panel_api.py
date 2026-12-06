"""The panel's websocket API: everything about a patient, permission-checked."""

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.household_pill_watch.const import (
    CONF_CARETAKERS,
    CONF_PERSON,
    DOMAIN,
)


async def _user(hass: HomeAssistant, name: str, admin: bool = False):
    group = "system-admin" if admin else "system-users"
    return await hass.auth.async_create_user(name, group_ids=[group])


async def _household(hass: HomeAssistant):
    admin = await _user(hass, "Admin", admin=True)  # first user = owner
    sonia = await _user(hass, "Sonia")
    mike = await _user(hass, "Mike")
    hass.states.async_set("person.sonia", "home", {"user_id": sonia.id})
    hass.states.async_set("person.mike", "home", {"user_id": mike.id})
    entries = {}
    for name, options in (
        ("Sonia", {CONF_PERSON: "person.sonia"}),
        ("Mike", {CONF_PERSON: "person.mike"}),
        ("Whiskers", {"patient_type": "cat", CONF_CARETAKERS: ["person.sonia"]}),
    ):
        entry = MockConfigEntry(
            domain=DOMAIN,
            title=name,
            data={"patient": name},
            options={"doses": [], "notify": "x", **options},
        )
        entry.add_to_hass(hass)
        assert await hass.config_entries.async_setup(entry.entry_id)
        entries[name] = entry
    await hass.async_block_till_done()
    return {"admin": admin, "sonia": sonia, "mike": mike}, entries


async def _ws(hass, hass_ws_client, user):
    refresh = await hass.auth.async_create_refresh_token(user, "https://example.com")
    token = hass.auth.async_create_access_token(refresh)
    return await hass_ws_client(hass, access_token=token)


class Client:
    def __init__(self, ws):
        self.ws = ws
        self.id = 0

    async def call(self, command, **data):
        self.id += 1
        await self.ws.send_json({"id": self.id, "type": f"{DOMAIN}/{command}", **data})
        return await self.ws.receive_json()


async def _client(hass, hass_ws_client, user) -> Client:
    return Client(await _ws(hass, hass_ws_client, user))


async def test_patients_lists_only_manageable(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, _ = await _household(hass)
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    msg = await sonia.call("patients")
    assert msg["success"]
    assert sorted(p["patient"] for p in msg["result"]) == ["Sonia", "Whiskers"]
    admin = await _client(hass, hass_ws_client, users["admin"])
    msg = await admin.call("patients")
    assert sorted(p["patient"] for p in msg["result"]) == ["Mike", "Sonia", "Whiskers"]


async def test_patient_detail_and_refusal(hass: HomeAssistant, hass_ws_client) -> None:
    users, entries = await _household(hass)
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    msg = await sonia.call("patient", entry_id=entries["Whiskers"].entry_id)
    assert msg["success"]
    detail = msg["result"]
    assert detail["patient"] == "Whiskers"
    for key in ("doses", "supplies", "medications", "reminder", "settings"):
        assert key in detail
    # Entity ids by role, so the panel can show live state for this patient.
    assert detail["entities"]["alerts"] == "sensor.whiskers_alerts"
    assert detail["entities"]["whereabouts"] == "select.whiskers_whereabouts"
    assert detail["entities"]["dose_switches"] == []
    msg = await sonia.call("patient", entry_id=entries["Mike"].entry_id)
    assert not msg["success"]
    assert msg["error"]["code"] == "unauthorized"


async def test_add_edit_remove_dose(hass: HomeAssistant, hass_ws_client) -> None:
    users, entries = await _household(hass)
    cat = entries["Whiskers"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    msg = await sonia.call(
        "dose/save",
        entry_id=cat.entry_id,
        dose={
            "time": "08:00",
            "meds": "Thyroid pill",
            "days": ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
        },
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert cat.options["doses"][0]["meds"] == "Thyroid pill"
    reg = er.async_get(hass)
    switch = reg.async_get_entity_id(
        "switch", DOMAIN, f"{cat.entry_id}_08_00_thyroid_pill"
    )
    assert switch and hass.states.get(switch)

    msg = await sonia.call(
        "dose/save",
        entry_id=cat.entry_id,
        index=0,
        dose={"time": "09:00", "meds": "Thyroid pill"},
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert cat.options["doses"][0]["time"] == "09:00"
    assert len(cat.options["doses"]) == 1

    msg = await sonia.call("dose/remove", entry_id=cat.entry_id, index=0)
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert cat.options["doses"] == []
    assert (
        reg.async_get_entity_id("switch", DOMAIN, f"{cat.entry_id}_08_00_thyroid_pill")
        is None
    )


async def test_dose_validation_and_duplicates(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    msg = await sonia.call(
        "dose/save", entry_id=me.entry_id, dose={"time": "8am", "meds": "X"}
    )
    assert not msg["success"]
    assert msg["error"]["code"] == "invalid_format"
    assert "time" in msg["error"]["message"]
    ok = {"time": "08:00", "meds": "Vitamin D"}
    assert (await sonia.call("dose/save", entry_id=me.entry_id, dose=ok))["success"]
    await hass.async_block_till_done()
    dup = await sonia.call("dose/save", entry_id=me.entry_id, dose=ok)
    assert not dup["success"]
    assert dup["error"]["code"] == "duplicate"


async def test_cannot_edit_someone_else(hass: HomeAssistant, hass_ws_client) -> None:
    users, entries = await _household(hass)
    mike = await _client(hass, hass_ws_client, users["mike"])
    msg = await mike.call(
        "dose/save",
        entry_id=entries["Sonia"].entry_id,
        dose={"time": "08:00", "meds": "X"},
    )
    assert msg["error"]["code"] == "unauthorized"
    assert entries["Sonia"].options["doses"] == []


async def test_supplies_and_medications(hass: HomeAssistant, hass_ws_client) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    assert (
        await sonia.call(
            "dose/save",
            entry_id=me.entry_id,
            dose={"time": "08:00", "meds": "Vitamin D"},
        )
    )["success"]
    await hass.async_block_till_done()
    msg = await sonia.call(
        "supply/save",
        entry_id=me.entry_id,
        supply={
            "supply_med": "Vitamin D",
            "supply_units": 60,
            "supply_per_dose": 1,
            "supply_threshold": 10,
            "supply_refill_to": 60,
        },
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert me.options["supplies"][0]["supply_units"] == 60
    msg = await sonia.call(
        "medication/save",
        entry_id=me.entry_id,
        medication={"med_name": "Vitamin D", "strength": "2000 IU"},
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert me.options["medications"][0]["strength"] == "2000 IU"
    assert (await sonia.call("supply/remove", entry_id=me.entry_id, med="Vitamin D"))[
        "success"
    ]
    assert (
        await sonia.call("medication/remove", entry_id=me.entry_id, name="Vitamin D")
    )["success"]
    await hass.async_block_till_done()
    assert me.options.get("supplies") == []
    assert me.options.get("medications") == []


async def test_alerts_save_is_one_atomic_save(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    msg = await sonia.call(
        "alerts/save",
        entry_id=me.entry_id,
        settings={"delivery": "live", "critical": False},
        reminder={"nag_minutes": 180, "nag_interval": 15},
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert me.options["nag_minutes"] == 180
    assert me.options["nag_interval"] == 15
    assert me.options["delivery"] == "live"
    # One bad value: nothing at all is saved.
    bad = await sonia.call(
        "alerts/save",
        entry_id=me.entry_id,
        settings={"delivery": "off"},
        reminder={"nag_minutes": 1},
    )
    assert bad["error"]["code"] == "invalid_format"
    assert me.options["delivery"] == "live"
    # Display settings are not alert settings: they belong to setup (admin).
    bad = await sonia.call(
        "alerts/save",
        entry_id=me.entry_id,
        settings={},
        reminder={"time_format": "24h"},
    )
    assert bad["error"]["code"] == "invalid_format"


async def test_setup_is_read_by_managers_and_saved_by_admins_only(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    cat = entries["Whiskers"]
    hass.services.async_register("notify", "mobile_app_sonia_iphone", lambda c: None)
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    detail = (await sonia.call("patient", entry_id=cat.entry_id))["result"]
    assert detail["setup"] == {
        "patient_type": "cat",
        "notify": "x",
        "pause_switches": False,
        "streak": False,
        "voice_assistants": "off",
        "voice_as_needed": False,
        "time_format": "12h",
        "reset_time": "00:01",
    }
    assert "mobile_app_sonia_iphone" in detail["notify_services"]
    change = {
        "patient_type": "dog",
        "notify": "mobile_app_sonia_iphone",
        "streak": True,
    }
    msg = await sonia.call("setup/save", entry_id=cat.entry_id, setup=change)
    assert msg["error"]["code"] == "unauthorized"
    assert cat.options["patient_type"] == "cat"
    admin = await _client(hass, hass_ws_client, users["admin"])
    msg = await admin.call(
        "setup/save",
        entry_id=cat.entry_id,
        setup={**change, "time_format": "24h", "reset_time": "03:00"},
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert cat.options["patient_type"] == "dog"
    assert cat.options["notify"] == "mobile_app_sonia_iphone"
    assert cat.options["streak"] is True
    assert cat.options["time_format"] == "24h"
    assert cat.options["reset_time"] == "03:00"
    bad = await admin.call(
        "setup/save", entry_id=cat.entry_id, setup={"patient_type": "dragon"}
    )
    assert bad["error"]["code"] == "invalid_format"
    # The pill-box plan and per-medication skip buttons are gone.
    gone = await admin.call(
        "setup/save", entry_id=cat.entry_id, setup={"plan_view": True}
    )
    assert gone["error"]["code"] == "invalid_format"
    gone = await admin.call(
        "setup/save", entry_id=cat.entry_id, setup={"skip_buttons": True}
    )
    assert gone["error"]["code"] == "invalid_format"
    assert "plan_view" not in cat.options and "skip_buttons" not in cat.options


async def test_pause_switches_are_listed_per_dose_and_removed_when_turned_off(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    admin = await _client(hass, hass_ws_client, users["admin"])
    dose = {"time": "08:00", "meds": "Vitamin D"}
    assert (await admin.call("dose/save", entry_id=me.entry_id, dose=dose))["success"]
    await hass.async_block_till_done()
    msg = await admin.call(
        "setup/save", entry_id=me.entry_id, setup={"pause_switches": True}
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    detail = (await admin.call("patient", entry_id=me.entry_id))["result"]
    switch = detail["entities"]["dose_switches"][0]
    pause = detail["entities"]["pause_switches"][switch]
    assert hass.states.get(pause) is not None
    msg = await admin.call(
        "setup/save", entry_id=me.entry_id, setup={"pause_switches": False}
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert er.async_get(hass).async_get(pause) is None
    detail = (await admin.call("patient", entry_id=me.entry_id))["result"]
    assert detail["entities"]["pause_switches"] == {}


# --- fields the panel form does not send survive an edit --------------------------


async def test_dose_edit_keeps_amount_settings_the_form_did_not_send(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    first = {"time": "08:00", "meds": "Insulin", "dose_units": 2.5, "ask_units": True}
    assert (await sonia.call("dose/save", entry_id=me.entry_id, dose=first))["success"]
    await hass.async_block_till_done()
    msg = await sonia.call(
        "dose/save",
        entry_id=me.entry_id,
        index=0,
        dose={"time": "09:00", "meds": "Insulin"},
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    dose = me.options["doses"][0]
    assert dose["time"] == "09:00"
    assert dose["dose_units"] == 2.5
    assert dose["ask_units"] is True
    # Sending them explicitly still changes them.
    msg = await sonia.call(
        "dose/save",
        entry_id=me.entry_id,
        index=0,
        dose={"time": "09:00", "meds": "Insulin", "dose_units": 0, "ask_units": False},
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert me.options["doses"][0]["dose_units"] == 0
    assert me.options["doses"][0]["ask_units"] is False


async def test_dose_marks_itself_setting_is_saved_kept_and_cleared(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    first = {"time": "21:00", "meds": "Night pill", "ask_units": True}
    assert (
        await sonia.call(
            "dose/save", entry_id=me.entry_id, dose={**first, "auto_mark": True}
        )
    )["success"]
    await hass.async_block_till_done()
    dose = me.options["doses"][0]
    assert dose["auto_mark"] is True
    assert dose["ask_units"] is False  # nobody is there to be asked

    async def edit(**change):
        msg = await sonia.call(
            "dose/save",
            entry_id=me.entry_id,
            index=0,
            dose={"time": "21:30", "meds": "Night pill", **change},
        )
        assert msg["success"], msg
        await hass.async_block_till_done()
        return me.options["doses"][0]

    assert (await edit())["auto_mark"] is True  # a form that leaves it out
    assert "auto_mark" not in await edit(auto_mark=False)
    await edit(auto_mark=True)
    # Timed from when the last was really taken: it cannot mark itself.
    assert "auto_mark" not in await edit(schedule_type="relative")
    bad = await sonia.call(
        "dose/save", entry_id=me.entry_id, index=0, dose={**first, "auto_mark": "yes"}
    )
    assert not bad["success"]


async def test_supply_edit_keeps_cost_and_refills_the_form_did_not_send(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    dose = {"time": "08:00", "meds": "Vitamin D"}
    assert (await sonia.call("dose/save", entry_id=me.entry_id, dose=dose))["success"]
    await hass.async_block_till_done()
    supply = {
        "supply_med": "Vitamin D",
        "supply_units": 60,
        "supply_per_dose": 1,
        "supply_threshold": 10,
        "supply_refill_to": 60,
    }
    full = {**supply, "supply_cost": 0.25, "supply_refills": 3}
    assert (await sonia.call("supply/save", entry_id=me.entry_id, supply=full))[
        "success"
    ]
    await hass.async_block_till_done()
    edited = {**supply, "supply_threshold": 14}
    assert (await sonia.call("supply/save", entry_id=me.entry_id, supply=edited))[
        "success"
    ]
    await hass.async_block_till_done()
    record = me.options["supplies"][0]
    assert record["supply_threshold"] == 14
    assert record["supply_cost"] == 0.25
    assert record["supply_refills"] == 3


async def test_place_add_without_a_location_says_so(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    msg = await sonia.call("place/add", entry_id=entries["Sonia"].entry_id)
    assert not msg["success"]
    assert msg["error"]["code"] == "no_location"


# --- stopping or deleting a medication -------------------------------------------------


async def test_stop_a_medication_keeps_details_and_delete_removes_them(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    for dose in (
        {"time": "08:00", "meds": "Vitamin D, Magnesium"},
        {"time": "20:00", "meds": "Vitamin D"},
    ):
        assert (await sonia.call("dose/save", entry_id=me.entry_id, dose=dose))[
            "success"
        ]
        await hass.async_block_till_done()
    supply = {
        "supply_med": "Vitamin D",
        "supply_units": 60,
        "supply_per_dose": 1,
        "supply_threshold": 10,
        "supply_refill_to": 60,
    }
    assert (await sonia.call("supply/save", entry_id=me.entry_id, supply=supply))[
        "success"
    ]
    detail = {"med_name": "Vitamin D", "strength": "2000 IU"}
    assert (
        await sonia.call("medication/save", entry_id=me.entry_id, medication=detail)
    )["success"]
    await hass.async_block_till_done()
    reg = er.async_get(hass)
    evening = reg.async_get_entity_id(
        "switch", DOMAIN, f"{me.entry_id}_20_00_vitamin_d"
    )
    assert evening

    msg = await sonia.call(
        "medication/remove", entry_id=me.entry_id, name="Vitamin D", keep_details=True
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert [(d["time"], d["meds"]) for d in me.options["doses"]] == [
        ("08:00", "Magnesium")
    ]
    assert me.options["supplies"] == []
    kept = me.options["medications"][0]
    assert kept["strength"] == "2000 IU"
    assert kept["stopped"]  # the date it was stopped
    assert reg.async_get(evening) is None  # its own dose is gone, with its switch
    # The dose that also holds Magnesium is still the same dose.
    morning = reg.async_get_entity_id(
        "switch", DOMAIN, f"{me.entry_id}_08_00_vitamin_d_magnesium"
    )
    assert hass.states.get(morning).attributes["medications"] == "Magnesium"

    msg = await sonia.call("medication/remove", entry_id=me.entry_id, name="Vitamin D")
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert me.options["medications"] == []


# --- medication groups ---------------------------------------------------------------


async def test_a_group_is_a_named_set_that_doses_use_by_name(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    dose = {"time": "08:00", "meds": "Morning pills"}
    assert (await sonia.call("dose/save", entry_id=me.entry_id, dose=dose))["success"]
    await hass.async_block_till_done()
    switch = "switch.sonia_8_00_am_morning_pills"
    assert hass.states.get(switch)

    # A member that is not part of any dose by its own name cannot be tracked yet.
    supply = {
        "supply_med": "NAC",
        "supply_units": 60,
        "supply_per_dose": 1,
        "supply_threshold": 10,
        "supply_refill_to": 60,
    }
    refused = await sonia.call("supply/save", entry_id=me.entry_id, supply=supply)
    assert not refused["success"]

    msg = await sonia.call(
        "group/save",
        entry_id=me.entry_id,
        group={"name": "Morning pills", "meds": ["NAC", " Milk Thistle "]},
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert me.options["groups"] == [
        {"name": "Morning pills", "meds": ["NAC", "Milk Thistle"]}
    ]
    assert me.options["doses"][0]["meds"] == "Morning pills"  # the dose is untouched
    assert hass.states.get(switch)  # same entity, same history
    detail = (await sonia.call("patient", entry_id=me.entry_id))["result"]
    assert detail["groups"] == me.options["groups"]

    # Its members are now medications on the schedule: supplies can be tracked,
    # and marking the group counts each member down.
    assert (await sonia.call("supply/save", entry_id=me.entry_id, supply=supply))[
        "success"
    ]
    await hass.async_block_till_done()
    listed = hass.states.get("sensor.sonia_medications").attributes["medications"]
    assert [m["name"] for m in listed] == ["Milk Thistle", "NAC"]
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": switch}, blocking=True
    )
    await hass.async_block_till_done()
    assert float(hass.states.get("number.sonia_nac_supply").state) == 59

    # Changing what is in the group keeps the dose and its entity.
    msg = await sonia.call(
        "group/save",
        entry_id=me.entry_id,
        group={"name": "Morning pills", "meds": ["NAC", "Milk Thistle", "Choline"]},
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert hass.states.get(switch)
    assert len(me.options["groups"]) == 1

    # Deleting a medication takes it out of its groups too.
    assert (
        await sonia.call("medication/remove", entry_id=me.entry_id, name="Choline")
    )["success"]
    await hass.async_block_till_done()
    assert me.options["groups"][0]["meds"] == ["NAC", "Milk Thistle"]

    # A group that doses still use cannot be removed from under them.
    msg = await sonia.call("group/remove", entry_id=me.entry_id, name="Morning pills")
    assert msg["error"]["code"] == "in_use"
    assert (await sonia.call("dose/remove", entry_id=me.entry_id, index=0))["success"]
    await hass.async_block_till_done()
    msg = await sonia.call("group/remove", entry_id=me.entry_id, name="Morning pills")
    assert msg["success"], msg
    assert me.options["groups"] == []


async def test_group_validation(hass: HomeAssistant, hass_ws_client) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])

    async def save(name, meds):
        return await sonia.call(
            "group/save", entry_id=me.entry_id, group={"name": name, "meds": meds}
        )

    assert (await save("Evening pills", ["NAC"]))["success"]
    for name, meds in (
        ("", ["NAC"]),  # needs a name
        ("Morning, pills", ["NAC"]),  # a separator would split it as two names
        ("Morning pills", []),  # needs at least one medication
        ("Morning pills", ["Evening pills"]),  # no groups inside groups
        ("NAC", ["Choline"]),  # the name of one of a group's medications
    ):
        bad = await save(name, meds)
        assert bad["error"]["code"] == "invalid_format", (name, meds)
    assert len(me.options["groups"]) == 1


async def test_each_medication_has_its_own_amount_in_a_group_or_a_dose(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    group = {
        "name": "Morning pills",
        "meds": ["NAC", "Milk Thistle"],
        "amounts": {"Milk Thistle": 2, "Not in the group": 9},
    }
    assert (await sonia.call("group/save", entry_id=me.entry_id, group=group))[
        "success"
    ]
    assert me.options["groups"][0]["amounts"] == {"Milk Thistle": 2.0}
    dose = {
        "time": "08:00",
        "meds": "Morning pills, Vitamin C",
        "amounts": {"Vitamin C": 3},
    }
    assert (await sonia.call("dose/save", entry_id=me.entry_id, dose=dose))["success"]
    await hass.async_block_till_done()
    assert me.options["doses"][0]["amounts"] == {"Vitamin C": 3.0}
    for med in ("NAC", "Milk Thistle", "Vitamin C"):
        supply = {
            "supply_med": med,
            "supply_units": 60,
            "supply_per_dose": 1,
            "supply_threshold": 10,
            "supply_refill_to": 60,
        }
        saved = await sonia.call("supply/save", entry_id=me.entry_id, supply=supply)
        assert saved["success"], saved
        await hass.async_block_till_done()
    switch = "switch.sonia_8_00_am_morning_pills_vitamin_c"
    assert hass.states.get(switch).attributes["amounts"] == {
        "Milk Thistle": 2.0,
        "Vitamin C": 3.0,
    }
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": switch}, blocking=True
    )
    await hass.async_block_till_done()
    left = {
        med: float(hass.states.get(f"number.sonia_{slug}_supply").state)
        for med, slug in (
            ("NAC", "nac"),
            ("Milk Thistle", "milk_thistle"),
            ("Vitamin C", "vitamin_c"),
        )
    }
    assert left == {"NAC": 59, "Milk Thistle": 58, "Vitamin C": 57}

    # An edit that does not send the amounts keeps them.
    msg = await sonia.call(
        "dose/save",
        entry_id=me.entry_id,
        index=0,
        dose={
            "time": "08:00",
            "meds": "Morning pills, Vitamin C",
            "days": ["mon", "tue"],
        },
    )
    assert msg["success"], msg
    assert me.options["doses"][0]["amounts"] == {"Vitamin C": 3.0}


async def test_a_supply_belongs_to_a_medication_not_to_a_dose(
    hass: HomeAssistant, hass_ws_client
) -> None:
    """A medication on the list can be tracked before any dose uses it; doses
    then use the supply up. Only a name nobody knows is refused."""
    from homeassistant.helpers import issue_registry as ir

    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    detail = {"med_name": "Losartan", "strength": "25mg"}
    assert (
        await sonia.call("medication/save", entry_id=me.entry_id, medication=detail)
    )["success"]
    await hass.async_block_till_done()

    def supply(med):
        return {
            "supply_med": med,
            "supply_units": 30,
            "supply_per_dose": 1,
            "supply_threshold": 7,
            "supply_refill_to": 30,
        }

    msg = await sonia.call(
        "supply/save", entry_id=me.entry_id, supply=supply("Losartan")
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert float(hass.states.get("number.sonia_losartan_supply").state) == 30
    # Not being on a dose yet is normal, not a problem to repair.
    assert not [i for (domain, i) in ir.async_get(hass).issues if domain == DOMAIN]
    unknown = await sonia.call(
        "supply/save", entry_id=me.entry_id, supply=supply("Lozartan")
    )
    assert unknown["error"]["code"] == "invalid_format"

    # A dose that uses it then counts it down.
    dose = {"time": "08:00", "meds": "Losartan"}
    assert (await sonia.call("dose/save", entry_id=me.entry_id, dose=dose))["success"]
    await hass.async_block_till_done()
    await hass.services.async_call(
        "switch",
        "turn_on",
        {"entity_id": "switch.sonia_8_00_am_losartan"},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert float(hass.states.get("number.sonia_losartan_supply").state) == 29


async def test_an_as_needed_medication_is_logged_when_taken_and_uses_its_supply(
    hass: HomeAssistant, hass_ws_client
) -> None:
    """No schedule: a few pills a month, logged only when one is taken."""
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])

    async def call(command, **data):
        msg = await sonia.call(command, entry_id=me.entry_id, **data)
        assert msg["success"], msg
        await hass.async_block_till_done()
        return msg["result"]

    await call("medication/save", medication={"med_name": "Sumatriptan"})
    await call(
        "supply/save",
        supply={
            "supply_med": "Sumatriptan",
            "supply_units": 5,
            "supply_per_dose": 1,
            "supply_threshold": 1,
            "supply_refill_to": 5,
        },
    )
    await call(
        "dose/save",
        dose={
            "time": "08:00",
            "meds": "Sumatriptan",
            "schedule_type": "prn",
            "amounts": {"Sumatriptan": 2},
        },
    )
    entities = (await call("patient"))["entities"]
    switch = entities["dose_switches"][0]
    roles = entities["as_needed"][switch]
    for role in ("log", "last_taken", "doses_today"):
        assert hass.states.get(roles[role]) is not None, role
    supply = "number.sonia_sumatriptan_supply"
    assert float(hass.states.get(supply).state) == 5
    await hass.services.async_call(
        "button", "press", {"entity_id": roles["log"]}, blocking=True
    )
    await hass.async_block_till_done()
    assert float(hass.states.get(supply).state) == 3  # two each time
    assert hass.states.get(roles["doses_today"]).state == "1"


async def test_a_supply_remembers_when_it_was_last_refilled(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    for command, data in (
        ("medication/save", {"medication": {"med_name": "Losartan"}}),
        (
            "supply/save",
            {
                "supply": {
                    "supply_med": "Losartan",
                    "supply_units": 3,
                    "supply_per_dose": 1,
                    "supply_threshold": 7,
                    "supply_refill_to": 30,
                }
            },
        ),
    ):
        assert (await sonia.call(command, entry_id=me.entry_id, **data))["success"]
        await hass.async_block_till_done()
    supply = "number.sonia_losartan_supply"
    assert hass.states.get(supply).attributes["last_refill"] is None
    await hass.services.async_call(
        "button", "press", {"entity_id": "button.sonia_losartan_refill"}, blocking=True
    )
    await hass.async_block_till_done()
    state = hass.states.get(supply)
    assert float(state.state) == 30
    today = dt_util.now().date().isoformat()
    assert state.attributes["last_refill"] == today
    assert await hass.config_entries.async_reload(me.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get(supply).attributes["last_refill"] == today


async def test_take_as_needed_is_set_on_the_medication(
    hass: HomeAssistant, hass_ws_client
) -> None:
    """No schedule entry to create by hand: the medication says it is taken
    as needed, and the log button and counters follow."""
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])

    async def save(**as_needed):
        medication = {"med_name": "Sumatriptan", "strength": "50mg"}
        if as_needed:
            medication["as_needed"] = as_needed
        msg = await sonia.call(
            "medication/save", entry_id=me.entry_id, medication=medication
        )
        assert msg["success"], msg
        await hass.async_block_till_done()
        return (await sonia.call("patient", entry_id=me.entry_id))["result"]

    detail = await save(on=True, amount=2, max_per_day=2, min_interval_hours=4)
    assert me.options["medications"][0] == {
        "med_name": "Sumatriptan",
        "full_name": "",
        "strength": "50mg",
        "brand": "",
        "prescribed_for": "",
        "dosage": "",
        "prescriber": "",
    }
    (dose,) = me.options["doses"]
    assert dose["meds"] == "Sumatriptan"
    assert dose["schedule_type"] == "prn"
    assert dose["amounts"] == {"Sumatriptan": 2.0}
    assert dose["max_per_day"] == 2
    assert dose["min_interval_hours"] == 4.0
    (switch,) = detail["entities"]["dose_switches"]
    log = detail["entities"]["as_needed"][switch]["log"]
    assert hass.states.get(log) is not None

    # Saving the details again without mentioning it leaves it as it is.
    await save()
    assert len(me.options["doses"]) == 1
    # Changing the amount keeps the same entry and button.
    detail = await save(on=True, amount=1)
    (dose,) = me.options["doses"]
    assert dose["amounts"] == {"Sumatriptan": 1.0}
    assert detail["entities"]["as_needed"][switch]["log"] == log
    # Turning it off removes the entry and its button.
    detail = await save(on=False)
    assert me.options["doses"] == []
    assert detail["entities"]["as_needed"] == {}
    assert er.async_get(hass).async_get(log) is None


async def test_a_refill_takes_the_amount_actually_received(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])

    async def call(command, **data):
        msg = await sonia.call(command, entry_id=me.entry_id, **data)
        await hass.async_block_till_done()
        return msg

    def supply(**extra):
        return {
            "supply_med": "Losartan",
            "supply_units": 6,
            "supply_per_dose": 1,
            "supply_threshold": 7,
            "supply_refill_to": 30,
            **extra,
        }

    assert (await call("medication/save", medication={"med_name": "Losartan"}))[
        "success"
    ]
    assert (await call("supply/save", supply=supply()))["success"]
    number = "number.sonia_losartan_supply"
    # The pharmacy gave 45 this time, not the usual 30.
    msg = await call("supply/refill", med="Losartan", amount=45)
    assert msg["success"], msg
    assert msg["result"] == {"count": 45.0}  # it reports the count it reached
    state = hass.states.get(number)
    assert float(state.state) == 45
    assert state.attributes["last_refill"] == dt_util.now().date().isoformat()
    # A supply set to "a refill adds to what is left" adds the amount received.
    assert (await call("supply/save", supply=supply(supply_refill_add=True)))["success"]
    assert float(hass.states.get(number).state) == 45
    assert (await call("supply/refill", med="Losartan", amount=10))["success"]
    assert float(hass.states.get(number).state) == 55
    # Without an amount it is the usual full supply.
    assert (await call("supply/refill", med="Losartan"))["success"]
    assert float(hass.states.get(number).state) == 85
    for bad in (0, -5):
        msg = await call("supply/refill", med="Losartan", amount=bad)
        assert msg["error"]["code"] == "invalid_format"
    msg = await call("supply/refill", med="Nothing", amount=5)
    assert msg["error"]["code"] == "not_found"


async def test_renaming_a_medication_carries_everything_that_refers_to_it(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])

    async def call(command, **data):
        msg = await sonia.call(command, entry_id=me.entry_id, **data)
        await hass.async_block_till_done()
        return msg

    for name in ("Asprin", "Losartan"):
        assert (
            await call(
                "medication/save", medication={"med_name": name, "strength": "81mg"}
            )
        )["success"]
    assert (
        await call(
            "supply/save",
            supply={
                "supply_med": "Asprin",
                "supply_units": 30,
                "supply_per_dose": 1,
                "supply_threshold": 7,
                "supply_refill_to": 30,
            },
        )
    )["success"]
    assert (
        await call(
            "group/save",
            group={"name": "Morning", "meds": ["Asprin"], "amounts": {"Asprin": 2}},
        )
    )["success"]
    assert (
        await call(
            "dose/save",
            dose={
                "time": "08:00",
                "meds": "Asprin, Losartan",
                "amounts": {"Asprin": 1, "Losartan": 1},
            },
        )
    )["success"]
    number = "number.sonia_asprin_supply"
    switch = "switch.sonia_8_00_am_asprin_losartan"
    await hass.services.async_call(
        "number", "set_value", {"entity_id": number, "value": 17}, blocking=True
    )
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": switch}, blocking=True
    )
    await hass.async_block_till_done()
    assert float(hass.states.get(number).state) == 16

    msg = await call(
        "medication/save",
        rename_from="Asprin",
        medication={"med_name": "Aspirin", "strength": "81mg"},
    )
    assert msg["success"], msg
    o = me.options
    assert [m["med_name"] for m in o["medications"]] == ["Aspirin", "Losartan"]
    assert o["supplies"][0]["supply_med"] == "Aspirin"
    assert o["groups"] == [
        {"name": "Morning", "meds": ["Aspirin"], "amounts": {"Aspirin": 2.0}}
    ]
    assert o["doses"][0]["meds"] == "Aspirin, Losartan"
    assert o["doses"][0]["amounts"] == {"Aspirin": 1.0, "Losartan": 1.0}
    # The same entities carry on: the count and today's mark are not lost.
    reg = er.async_get(hass)
    assert float(hass.states.get(number).state) == 16
    assert reg.async_get(number).unique_id == f"{me.entry_id}_supply_aspirin"
    assert hass.states.get(switch).state == "on"
    assert reg.async_get(switch).unique_id == f"{me.entry_id}_08_00_asprin_losartan"
    assert hass.states.get(switch).attributes["medications"] == "Aspirin, Losartan"

    taken = await call(
        "medication/save", rename_from="Aspirin", medication={"med_name": "losartan"}
    )
    assert taken["error"]["code"] == "duplicate"
    bad = await call(
        "medication/save", rename_from="Aspirin", medication={"med_name": "A, B"}
    )
    assert bad["error"]["code"] == "invalid_format"
    assert o is me.options or me.options["medications"][0]["med_name"] == "Aspirin"


# --- a dose is the same dose when its time or medications change ---------------------


async def test_a_dose_keeps_its_entity_and_todays_mark_when_it_is_retimed(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])

    async def call(command, **data):
        msg = await sonia.call(command, entry_id=me.entry_id, **data)
        assert msg["success"], msg
        await hass.async_block_till_done()
        return msg["result"]

    await call("medication/save", medication={"med_name": "Losartan"})
    await call(
        "supply/save",
        supply={
            "supply_med": "Losartan",
            "supply_units": 30,
            "supply_per_dose": 1,
            "supply_threshold": 7,
            "supply_refill_to": 30,
        },
    )
    await call("dose/save", dose={"time": "08:00", "meds": "Losartan"})
    switch = "switch.sonia_8_00_am_losartan"
    reg = er.async_get(hass)
    unique_id = reg.async_get(switch).unique_id
    assert me.options["doses"][0]["id"] == "08_00_losartan"
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": switch}, blocking=True
    )
    await hass.async_block_till_done()
    supply = "number.sonia_losartan_supply"
    assert float(hass.states.get(supply).state) == 29

    # Moved an hour later, and a second medication added: still the same dose.
    await call(
        "dose/save", index=0, dose={"time": "09:00", "meds": "Losartan, Vitamin D"}
    )
    state = hass.states.get(switch)
    assert state is not None and state.state == "on", "still taken today"
    assert reg.async_get(switch).unique_id == unique_id
    assert me.options["doses"][0]["id"] == "08_00_losartan"
    assert state.attributes["medications"] == "Losartan, Vitamin D"
    assert "9:00" in state.attributes["friendly_name"]
    assert float(hass.states.get(supply).state) == 29, "not counted a second time"
    assert (
        len([s for s in hass.states.async_all("switch") if "losartan" in s.entity_id])
        == 1
    )

    # A new dose at the old time and name is a different dose.
    await call("dose/save", dose={"time": "08:00", "meds": "Losartan"})
    ids = [d["id"] for d in me.options["doses"]]
    assert len(set(ids)) == 2 and ids[0] == "08_00_losartan"
    states = [s for s in hass.states.async_all("switch") if "losartan" in s.entity_id]
    assert len(states) == 2
    assert {s.state for s in states} == {"on", "off"}


async def test_doses_from_before_ids_keep_their_entities(hass: HomeAssistant) -> None:
    """An existing dose gets as its id exactly what its entities were already
    keyed by, so nothing about it changes."""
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
        },
    )
    entry.add_to_hass(hass)
    reg = er.async_get(hass)
    before = reg.async_get_or_create(
        "switch", DOMAIN, f"{entry.entry_id}_08_00_keppra_vitamin_d", config_entry=entry
    )
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.options["doses"][0]["id"] == "08_00_keppra_vitamin_d"
    assert hass.states.get(before.entity_id) is not None
    assert not hass.states.get(before.entity_id).attributes.get("restored")


async def test_a_deleted_dose_does_not_leave_its_mark_for_a_new_one(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    dose = {"time": "08:00", "meds": "Vitamin D"}
    switch = "switch.sonia_8_00_am_vitamin_d"
    assert (await sonia.call("dose/save", entry_id=me.entry_id, dose=dose))["success"]
    await hass.async_block_till_done()
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": switch}, blocking=True
    )
    await hass.async_block_till_done()
    assert (await sonia.call("dose/remove", entry_id=me.entry_id, index=0))["success"]
    await hass.async_block_till_done()
    assert hass.states.get(switch) is None
    assert (await sonia.call("dose/save", entry_id=me.entry_id, dose=dose))["success"]
    await hass.async_block_till_done()
    assert hass.states.get(switch).state == "off", "a new dose starts not taken"
