"""Builds a person with Mobile App devices like the real household."""

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry


def add_phone(hass: HomeAssistant, name: str, slug: str, time_zone=None) -> str:
    """A Mobile App device with a tracker and a Geocoded Location sensor."""
    app = MockConfigEntry(domain="mobile_app", title=name)
    app.add_to_hass(hass)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=app.entry_id,
        identifiers={("mobile_app", slug)},
        name=name,
    )
    ents = er.async_get(hass)
    ents.async_get_or_create(
        "device_tracker",
        "mobile_app",
        f"{slug}-tracker",
        device_id=device.id,
        suggested_object_id=slug,
        config_entry=app,
    )
    geo = ents.async_get_or_create(
        "sensor",
        "mobile_app",
        f"{slug}_geocoded_location",
        device_id=device.id,
        suggested_object_id=f"{slug}_geocoded_location",
        config_entry=app,
    )
    if time_zone is not None:
        hass.states.async_set(geo.entity_id, "Somewhere", {"Time Zone": time_zone})
    return device.id


def add_person(hass: HomeAssistant, slug: str, trackers: list[str]) -> str:
    entity_id = f"person.{slug}"
    hass.states.async_set(entity_id, "home", {"device_trackers": trackers})
    return entity_id
