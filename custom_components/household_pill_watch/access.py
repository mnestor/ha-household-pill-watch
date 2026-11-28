"""Who may manage which patient from the panel.

A Home Assistant user manages the patient linked to their own person (the
person whose `user_id` is theirs), and every pet that lists that person as a
caretaker. Admins manage everyone. Anyone else manages nothing.
"""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant

from .const import CONF_CARETAKERS, CONF_PERSON, DOMAIN


def user_persons(hass: HomeAssistant, user: Any) -> set[str]:
    """Person entities that belong to this user."""
    if user is None:
        return set()
    return {
        state.entity_id
        for state in hass.states.async_all("person")
        if state.attributes.get("user_id") == user.id
    }


def manageable_entry_ids(hass: HomeAssistant, user: Any) -> set[str]:
    """Config entry ids of the patients this user may manage."""
    entries = hass.config_entries.async_entries(DOMAIN)
    if user is None:
        return set()
    if user.is_admin:
        return {e.entry_id for e in entries}
    persons = user_persons(hass, user)
    if not persons:
        return set()
    return {
        e.entry_id
        for e in entries
        if e.options.get(CONF_PERSON) in persons
        or persons & set(e.options.get(CONF_CARETAKERS) or [])
    }


def can_manage(hass: HomeAssistant, user: Any, entry_id: str) -> bool:
    return entry_id in manageable_entry_ids(hass, user)
