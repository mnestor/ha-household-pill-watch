"""Every websocket command, frozen with its permission tier.

listed:  returns only the patients the caller may manage (no entry_id).
manage:  takes an entry_id; refused unless the caller may manage that patient.
admin:   takes an entry_id; refused unless the caller is an administrator.
A new command must be added here deliberately, with its tier.
"""

import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.household_pill_watch.const import CONF_PERSON, DOMAIN

TIERS = {
    "patients": "listed",
    "settings/get": "listed",
    "patient": "manage",
    "dose/save": "manage",
    "dose/remove": "manage",
    "supply/save": "manage",
    "supply/remove": "manage",
    "supply/refill": "manage",
    "medication/save": "manage",
    "medication/remove": "manage",
    "alerts/save": "manage",
    "setup/save": "admin",
    "settings/update": "manage",
    "place/add": "manage",
    "place/remove": "manage",
    "group/save": "manage",
    "group/remove": "manage",
}
PAYLOADS = {
    "dose/save": {"dose": {"time": "08:00", "meds": "X"}},
    "dose/remove": {"index": 0},
    "supply/save": {"supply": {"supply_med": "X"}},
    "supply/remove": {"med": "X"},
    "supply/refill": {"med": "X", "amount": 5},
    "medication/save": {"medication": {"med_name": "X"}},
    "medication/remove": {"name": "X"},
    "alerts/save": {"settings": {}, "reminder": {}},
    "setup/save": {"setup": {"patient_type": "dog"}},
    "settings/update": {"settings": {}},
    "place/remove": {"index": 0},
    "group/save": {"group": {"name": "G", "meds": ["X"]}},
    "group/remove": {"name": "G"},
}


async def test_registered_commands_match_the_matrix(hass: HomeAssistant) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN, data={"patient": "A"}, options={"doses": [], "notify": "x"}
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    registered = {
        t.removeprefix(f"{DOMAIN}/")
        for t in hass.data["websocket_api"]
        if t.startswith(f"{DOMAIN}/")
    }
    assert registered == set(TIERS)


@pytest.mark.parametrize("command", [c for c, t in TIERS.items() if t != "listed"])
async def test_manage_commands_refuse_other_patients(
    hass: HomeAssistant, hass_ws_client, command: str
) -> None:
    await hass.auth.async_create_user("Owner", group_ids=["system-admin"])
    mike = await hass.auth.async_create_user("Mike", group_ids=["system-users"])
    hass.states.async_set("person.mike", "home", {"user_id": mike.id})
    hass.states.async_set("person.sonia", "home", {})
    sonia_entry = MockConfigEntry(
        domain=DOMAIN,
        data={"patient": "Sonia"},
        options={"doses": [], "notify": "x", CONF_PERSON: "person.sonia"},
    )
    sonia_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(sonia_entry.entry_id)
    refresh = await hass.auth.async_create_refresh_token(mike, "https://example.com")
    ws = await hass_ws_client(
        hass, access_token=hass.auth.async_create_access_token(refresh)
    )
    await ws.send_json(
        {
            "id": 1,
            "type": f"{DOMAIN}/{command}",
            "entry_id": sonia_entry.entry_id,
            **PAYLOADS.get(command, {}),
        }
    )
    msg = await ws.receive_json()
    assert not msg["success"]
    assert msg["error"]["code"] == "unauthorized"
    assert sonia_entry.options["doses"] == []
    assert "patient_type" not in sonia_entry.options
    assert "groups" not in sonia_entry.options
