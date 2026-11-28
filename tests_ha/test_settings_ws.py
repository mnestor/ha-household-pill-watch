"""Step 7: fork settings over the websocket API (panel settings)."""

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.household_pill_watch.const import DOMAIN


async def _entry(hass: HomeAssistant) -> MockConfigEntry:
    hass.states.async_set("zone.home", "0", {})
    hass.states.async_set("zone.work", "0", {})
    hass.states.async_set("person.mike", "home", {})
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Whiskers",
        data={"patient": "Whiskers"},
        options={"doses": [], "notify": "x", "patient_type": "cat"},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_get_settings(hass: HomeAssistant, hass_ws_client) -> None:
    entry = await _entry(hass)
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": f"{DOMAIN}/settings/get"})
    msg = await ws.receive_json()
    assert msg["success"]
    patient = next(p for p in msg["result"] if p["entry_id"] == entry.entry_id)
    assert patient["patient"] == "Whiskers"
    assert patient["settings"]["delivery"] == "shadow"
    assert patient["settings"]["alert_zones"] == ["zone.home"]
    assert patient["settings"]["travel_miles"] == 75


async def test_update_settings_applies(hass: HomeAssistant, hass_ws_client) -> None:
    entry = await _entry(hass)
    ws = await hass_ws_client(hass)
    await ws.send_json(
        {
            "id": 1,
            "type": f"{DOMAIN}/settings/update",
            "entry_id": entry.entry_id,
            "settings": {
                "delivery": "live",
                "critical": False,
                "travel_miles": 100,
                "alert_zones": ["zone.home", "zone.work"],
                "caretakers": ["person.mike"],
                "travels_with": "person.mike",
            },
        }
    )
    msg = await ws.receive_json()
    assert msg["success"], msg
    await hass.async_block_till_done()
    assert entry.options["delivery"] == "live"
    assert entry.options["critical"] is False
    assert entry.options["travel_miles"] == 100
    assert entry.options["alert_zones"] == ["zone.home", "zone.work"]
    assert entry.options["caretakers"] == ["person.mike"]
    assert entry.options["travels_with"] == "person.mike"
    assert entry.options["doses"] == []  # untouched


async def test_update_settings_validates(hass: HomeAssistant, hass_ws_client) -> None:
    entry = await _entry(hass)
    ws = await hass_ws_client(hass)
    await ws.send_json(
        {
            "id": 1,
            "type": f"{DOMAIN}/settings/update",
            "entry_id": entry.entry_id,
            "settings": {"delivery": "loud", "alert_zones": ["light.kitchen"]},
        }
    )
    msg = await ws.receive_json()
    assert not msg["success"]
    assert entry.options.get("delivery") is None


async def test_update_settings_requires_admin(
    hass: HomeAssistant, hass_ws_client, hass_admin_user
) -> None:
    entry = await _entry(hass)
    hass_admin_user.groups = []  # make the test user a non-admin
    ws = await hass_ws_client(hass)
    await ws.send_json(
        {
            "id": 1,
            "type": f"{DOMAIN}/settings/update",
            "entry_id": entry.entry_id,
            "settings": {"delivery": "live"},
        }
    )
    msg = await ws.receive_json()
    assert not msg["success"]
    assert msg["error"]["code"] == "unauthorized"
