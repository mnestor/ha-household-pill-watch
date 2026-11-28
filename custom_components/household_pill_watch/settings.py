"""This project's own per-patient settings: one validation for every editor.

Used by the websocket API behind the panel's Settings area. Doses, supplies
and medication details keep their own (original) settings screens.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.helpers import config_validation as cv

from .const import (
    CONF_ALERT_ZONES,
    CONF_CARETAKERS,
    CONF_CRITICAL,
    CONF_DELIVERY,
    CONF_TRAVEL_MILES,
    CONF_TRAVELS_WITH,
    CONF_WATCH_DEVICE,
    DEFAULT_ALERT_ZONES,
    DEFAULT_CRITICAL,
    DEFAULT_DELIVERY,
    DEFAULT_TRAVEL_MILES,
    DELIVERY_LIVE,
    DELIVERY_OFF,
    DELIVERY_SHADOW,
)

# Keys removed from options when set to None / empty (they are optional).
_OPTIONAL = (CONF_WATCH_DEVICE, CONF_CARETAKERS, CONF_TRAVELS_WITH)

SETTINGS_SCHEMA = vol.Schema(
    {
        vol.Optional(CONF_DELIVERY): vol.In(
            [DELIVERY_OFF, DELIVERY_SHADOW, DELIVERY_LIVE]
        ),
        vol.Optional(CONF_CRITICAL): cv.boolean,
        vol.Optional(CONF_TRAVEL_MILES): vol.All(
            vol.Coerce(int), vol.Range(min=5, max=2000)
        ),
        vol.Optional(CONF_ALERT_ZONES): vol.All(
            [cv.entity_domain("zone")], vol.Length(min=1)
        ),
        vol.Optional(CONF_WATCH_DEVICE): vol.Any(None, cv.string),
        vol.Optional(CONF_CARETAKERS): vol.Any(None, [cv.entity_domain("person")]),
        vol.Optional(CONF_TRAVELS_WITH): vol.Any(None, cv.entity_domain("person")),
    },
    extra=vol.PREVENT_EXTRA,
)


def current_settings(options: dict[str, Any]) -> dict[str, Any]:
    """The settings as they apply now, defaults filled in."""
    return {
        CONF_DELIVERY: options.get(CONF_DELIVERY, DEFAULT_DELIVERY),
        CONF_CRITICAL: bool(options.get(CONF_CRITICAL, DEFAULT_CRITICAL)),
        CONF_TRAVEL_MILES: int(options.get(CONF_TRAVEL_MILES, DEFAULT_TRAVEL_MILES)),
        CONF_ALERT_ZONES: list(options.get(CONF_ALERT_ZONES) or DEFAULT_ALERT_ZONES),
        CONF_WATCH_DEVICE: options.get(CONF_WATCH_DEVICE),
        CONF_CARETAKERS: list(options.get(CONF_CARETAKERS) or []),
        CONF_TRAVELS_WITH: options.get(CONF_TRAVELS_WITH),
    }


def apply_settings(options: dict[str, Any], changes: dict[str, Any]) -> dict[str, Any]:
    """New options with validated changes merged in (raises vol.Invalid)."""
    valid = SETTINGS_SCHEMA(changes)
    merged = dict(options)
    for key, value in valid.items():
        if key in _OPTIONAL and not value:
            merged.pop(key, None)
        else:
            merged[key] = value
    return merged
