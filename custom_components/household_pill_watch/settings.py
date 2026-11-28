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
    CONF_NOTIFY,
    CONF_PATIENT_TYPE,
    CONF_PAUSE_SWITCHES,
    CONF_PLAN_VIEW,
    CONF_RESET_TIME,
    CONF_SKIP_BUTTONS,
    CONF_STREAK,
    CONF_TIME_FORMAT,
    CONF_TRAVEL_MILES,
    CONF_TRAVELS_WITH,
    CONF_WATCH_DEVICE,
    DEFAULT_ALERT_ZONES,
    DEFAULT_CRITICAL,
    DEFAULT_DELIVERY,
    DEFAULT_PATIENT_TYPE,
    DEFAULT_PAUSE_SWITCHES,
    DEFAULT_RESET_TIME,
    DEFAULT_SKIP_BUTTONS,
    DEFAULT_STREAK,
    DEFAULT_TIME_FORMAT,
    DEFAULT_TRAVEL_MILES,
    DELIVERY_LIVE,
    DELIVERY_OFF,
    DELIVERY_SHADOW,
    PATIENT_ICONS,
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


# --- setup: what an administrator decides once per person or pet ----------------------

_FEATURES = {
    CONF_SKIP_BUTTONS: DEFAULT_SKIP_BUTTONS,
    CONF_PAUSE_SWITCHES: DEFAULT_PAUSE_SWITCHES,
    CONF_STREAK: DEFAULT_STREAK,
}

SETUP_SCHEMA = vol.Schema(
    {
        vol.Optional(CONF_PATIENT_TYPE): vol.In(list(PATIENT_ICONS)),
        # May be empty: caretakers, when set, get the reminders instead.
        vol.Optional(CONF_NOTIFY): cv.string,
        **{vol.Optional(key): cv.boolean for key in _FEATURES},
        vol.Optional(CONF_TIME_FORMAT): vol.In(["12h", "24h"]),
        vol.Optional(CONF_RESET_TIME): vol.Match(
            r"^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$"
        ),
    },
    extra=vol.PREVENT_EXTRA,
)


def current_setup(options: dict[str, Any]) -> dict[str, Any]:
    """The setup as it applies now, defaults filled in."""
    return {
        CONF_PATIENT_TYPE: options.get(CONF_PATIENT_TYPE, DEFAULT_PATIENT_TYPE),
        CONF_NOTIFY: str(options.get(CONF_NOTIFY) or ""),
        **{key: bool(options.get(key, default)) for key, default in _FEATURES.items()},
        CONF_TIME_FORMAT: options.get(CONF_TIME_FORMAT, DEFAULT_TIME_FORMAT),
        CONF_RESET_TIME: str(options.get(CONF_RESET_TIME, DEFAULT_RESET_TIME))[:5],
    }


def apply_setup(options: dict[str, Any], changes: dict[str, Any]) -> dict[str, Any]:
    """New options with validated setup changes merged in (raises vol.Invalid)."""
    valid = SETUP_SCHEMA(changes)
    merged = dict(options)
    # The pill-box plan is no longer offered (the panel never showed it, and it
    # does not understand groups): any save of the setup switches it off.
    merged.pop(CONF_PLAN_VIEW, None)
    for key, value in valid.items():
        if key == CONF_NOTIFY:
            value = str(value).removeprefix("notify.")
        elif key == CONF_RESET_TIME:
            value = str(value)[:5]
        merged[key] = value
    return merged
