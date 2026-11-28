"""Who may manage which patient from the panel.

A Home Assistant user manages the patient linked to their own person, and any
pet that lists their person as a caretaker. Admins manage everyone.
"""

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.household_pill_watch.access import (
    can_manage,
    manageable_entry_ids,
)
from custom_components.household_pill_watch.const import (
    CONF_CARETAKERS,
    CONF_PERSON,
    DOMAIN,
)


def _entry(hass: HomeAssistant, name: str, **options) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=name,
        data={"patient": name},
        options={"doses": [], "notify": "x", **options},
    )
    entry.add_to_hass(hass)
    return entry


async def _user(hass: HomeAssistant, name: str, admin: bool = False):
    group = "system-admin" if admin else "system-users"
    return await hass.auth.async_create_user(name, group_ids=[group])


async def _household(hass: HomeAssistant):
    # The first user Home Assistant creates is the owner (an admin), so make
    # that someone else.
    admin_user = await _user(hass, "Admin", admin=True)
    mike_user = await _user(hass, "Mike")
    sonia_user = await _user(hass, "Sonia")
    guest_user = await _user(hass, "Guest")
    hass.states.async_set("person.mike", "home", {"user_id": mike_user.id})
    hass.states.async_set("person.sonia", "home", {"user_id": sonia_user.id})
    mike = _entry(hass, "Mike", **{CONF_PERSON: "person.mike"})
    sonia = _entry(hass, "Sonia", **{CONF_PERSON: "person.sonia"})
    cat = _entry(
        hass, "Whiskers", patient_type="cat", **{CONF_CARETAKERS: ["person.sonia"]}
    )
    dog = _entry(hass, "Rex", patient_type="dog")
    return {
        "users": (mike_user, sonia_user, guest_user, admin_user),
        "entries": (mike, sonia, cat, dog),
    }


async def test_user_manages_own_patient_only(hass: HomeAssistant) -> None:
    h = await _household(hass)
    mike_user = h["users"][0]
    mike, sonia, cat, dog = h["entries"]
    assert manageable_entry_ids(hass, mike_user) == {mike.entry_id}
    assert can_manage(hass, mike_user, mike.entry_id)
    assert not can_manage(hass, mike_user, sonia.entry_id)


async def test_caretaker_manages_their_pet(hass: HomeAssistant) -> None:
    h = await _household(hass)
    sonia_user = h["users"][1]
    mike, sonia, cat, dog = h["entries"]
    assert manageable_entry_ids(hass, sonia_user) == {sonia.entry_id, cat.entry_id}
    assert not can_manage(hass, sonia_user, dog.entry_id)


async def test_user_without_person_manages_nothing(hass: HomeAssistant) -> None:
    h = await _household(hass)
    guest_user = h["users"][2]
    assert manageable_entry_ids(hass, guest_user) == set()


async def test_admin_manages_everyone(hass: HomeAssistant) -> None:
    h = await _household(hass)
    admin_user = h["users"][3]
    assert manageable_entry_ids(hass, admin_user) == {e.entry_id for e in h["entries"]}


async def test_unknown_entry_is_not_manageable(hass: HomeAssistant) -> None:
    h = await _household(hass)
    assert not can_manage(hass, h["users"][3], "no-such-entry")
