"""The panel's websocket API: everything about a patient, permission-checked."""

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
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
        reg.async_get_entity_id("switch", DOMAIN, f"{cat.entry_id}_09_00_thyroid_pill")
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


async def test_reminder_and_alert_settings_by_owner(
    hass: HomeAssistant, hass_ws_client
) -> None:
    users, entries = await _household(hass)
    me = entries["Sonia"]
    sonia = await _client(hass, hass_ws_client, users["sonia"])
    msg = await sonia.call(
        "reminder/save",
        entry_id=me.entry_id,
        reminder={
            "nag_minutes": 180,
            "nag_interval": 15,
            "time_format": "24h",
            "reset_time": "03:00",
        },
    )
    assert msg["success"], msg
    msg = await sonia.call(
        "settings/update", entry_id=me.entry_id, settings={"delivery": "live"}
    )
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert me.options["nag_minutes"] == 180
    assert me.options["time_format"] == "24h"
    assert me.options["reset_time"] == "03:00"
    assert me.options["delivery"] == "live"
    bad = await sonia.call(
        "reminder/save", entry_id=me.entry_id, reminder={"nag_minutes": 1}
    )
    assert bad["error"]["code"] == "invalid_format"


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
