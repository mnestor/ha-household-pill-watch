"""Pet helpers (fork): whereabouts state and caretakers' phones.

A pet's whereabouts (home / travelling / boarded) is set by its Whereabouts
select. Travelling makes the pet's clock follow the "travels with" caretaker's
phone; boarded pauses every dose so nothing alerts or counts as missed.
"""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.util import slugify

from .clock_runtime import entity_entry_id
from .const import (
    CONF_PERSON,
    CONF_PHONE_DEVICE,
    DOMAIN,
    WHEREABOUTS_BOARDED,
    WHEREABOUTS_HOME,
)
from .patient_clock import phone_devices_for_person

DATA_WHEREABOUTS = f"{DOMAIN}_whereabouts"
DATA_CLOCK_REFRESH = f"{DOMAIN}_clock_refresh"


def get_whereabouts(hass: Any, entry_id: str | None) -> str:
    data = getattr(hass, "data", None)
    if not entry_id or not isinstance(data, dict):
        return WHEREABOUTS_HOME
    return data.get(DATA_WHEREABOUTS, {}).get(entry_id, WHEREABOUTS_HOME)


def entity_boarded(entity: Any) -> bool:
    return (
        get_whereabouts(getattr(entity, "hass", None), entity_entry_id(entity))
        == WHEREABOUTS_BOARDED
    )


def caretaker_phone(hass: HomeAssistant, person: str | None) -> str | None:
    """The phone a caretaker uses: the one linked on their own patient entry,
    else their first Companion app device."""
    if not person:
        return None
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.options.get(CONF_PERSON) == person and entry.options.get(
            CONF_PHONE_DEVICE
        ):
            return entry.options[CONF_PHONE_DEVICE]
    state = hass.states.get(person)
    trackers = state.attributes.get("device_trackers") if state else None
    phones = phone_devices_for_person(trackers, er.async_get(hass).entities.values())
    return phones[0] if phones else None


def notify_service_for_device(hass: HomeAssistant, device_id: str | None) -> str | None:
    """The Companion app notify service for a device: mobile_app_<device name>."""
    if not device_id:
        return None
    device = dr.async_get(hass).async_get(device_id)
    if device is None or not device.name:
        return None
    return f"mobile_app_{slugify(device.name)}"
