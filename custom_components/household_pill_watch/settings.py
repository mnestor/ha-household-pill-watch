"""This project's own per-patient settings: one validation for every editor.

Alert and care settings (Alerts and Pet care tabs) and setup (Setup tab),
validated here for the websocket API behind the panel.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.helpers import config_validation as cv

from .validation import MAX_ID
from .const import (
    PATIENT_TYPES,
    notify_name,
    TIME_PATTERN,
    CONF_ALERT_ZONES,
    CONF_CARETAKERS,
    CONF_CRITICAL,
    CONF_DELIVERY,
    CONF_HIDE_NAMES,
    CONF_NOTIFY,
    CONF_PATIENT_TYPE,
    CONF_PERSON,
    CONF_PAUSE_SWITCHES,
    CONF_RESET_TIME,
    CONF_STREAK,
    CONF_TIME_FORMAT,
    CONF_TRAVEL_MILES,
    CONF_TRAVELS_WITH,
    CONF_VOICE,
    CONF_VOICE_AS_NEEDED,
    CONF_WATCH_DEVICE,
    DEFAULT_ALERT_ZONES,
    DEFAULT_CRITICAL,
    DEFAULT_DELIVERY,
    DEFAULT_HIDE_NAMES,
    DEFAULT_PATIENT_TYPE,
    DEFAULT_PAUSE_SWITCHES,
    DEFAULT_RESET_TIME,
    DEFAULT_STREAK,
    DEFAULT_TIME_FORMAT,
    DEFAULT_TRAVEL_MILES,
    DEFAULT_VOICE,
    DEFAULT_VOICE_AS_NEEDED,
    VOICE_MODES,
    DELIVERY_LIVE,
    DELIVERY_OFF,
    DELIVERY_SHADOW,
)

# Keys removed from options when set to None / empty (they are optional).
_OPTIONAL = (CONF_WATCH_DEVICE, CONF_CARETAKERS, CONF_TRAVELS_WITH)
# Settings only an administrator may change: a caretaker manages the person or
# pet and gets their reminders, so choosing caretakers grants and revokes both.
ADMIN_SETTINGS = frozenset({CONF_CARETAKERS, CONF_TRAVELS_WITH})


def _entity(domain: str):
    return vol.All(str, vol.Length(max=MAX_ID), cv.entity_domain(domain))


SETTINGS_SCHEMA = vol.Schema(
    {
        vol.Optional(CONF_DELIVERY): vol.In(
            [DELIVERY_OFF, DELIVERY_SHADOW, DELIVERY_LIVE]
        ),
        vol.Optional(CONF_CRITICAL): cv.boolean,
        vol.Optional(CONF_HIDE_NAMES): cv.boolean,
        vol.Optional(CONF_TRAVEL_MILES): vol.All(
            vol.Coerce(int), vol.Range(min=5, max=2000)
        ),
        vol.Optional(CONF_ALERT_ZONES): vol.All(
            [_entity("zone")], vol.Length(min=1, max=50)
        ),
        vol.Optional(CONF_WATCH_DEVICE): vol.Any(
            None, vol.All(str, vol.Length(max=MAX_ID))
        ),
        vol.Optional(CONF_CARETAKERS): vol.Any(
            None, vol.All([_entity("person")], vol.Length(max=20))
        ),
        vol.Optional(CONF_TRAVELS_WITH): vol.Any(None, _entity("person")),
    },
    extra=vol.PREVENT_EXTRA,
)


def reaches_someone(options: dict[str, Any]) -> bool:
    """Whether a reminder for this person or pet would be sent to anyone: to
    the notify service, or, for someone with no login, to their caretakers."""
    if notify_name(options.get(CONF_NOTIFY)):
        return True
    return not options.get(CONF_PERSON) and bool(options.get(CONF_CARETAKERS))


def _still_reaches(before: dict[str, Any], after: dict[str, Any]) -> dict[str, Any]:
    """Refuse a change that would leave nobody to remind. (Someone who already
    has nobody can still have their other settings saved.)"""
    if reaches_someone(before) and not reaches_someone(after):
        raise vol.Invalid(
            "Nobody would be reminded. Choose a caretaker or a notify service first."
        )
    return after


def current_settings(options: dict[str, Any]) -> dict[str, Any]:
    """The settings as they apply now, defaults filled in."""
    return {
        CONF_DELIVERY: options.get(CONF_DELIVERY, DEFAULT_DELIVERY),
        CONF_CRITICAL: bool(options.get(CONF_CRITICAL, DEFAULT_CRITICAL)),
        CONF_HIDE_NAMES: bool(options.get(CONF_HIDE_NAMES, DEFAULT_HIDE_NAMES)),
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
    return _still_reaches(options, merged)


# --- setup: what an administrator decides once per person or pet ----------------------

_FEATURES = {
    CONF_PAUSE_SWITCHES: DEFAULT_PAUSE_SWITCHES,
    CONF_STREAK: DEFAULT_STREAK,
    CONF_VOICE_AS_NEEDED: DEFAULT_VOICE_AS_NEEDED,
}

SETUP_SCHEMA = vol.Schema(
    {
        vol.Optional(CONF_PATIENT_TYPE): vol.In(list(PATIENT_TYPES)),
        # May be empty: caretakers, when set, get the reminders instead.
        vol.Optional(CONF_NOTIFY): vol.All(str, vol.Length(max=MAX_ID)),
        **{vol.Optional(key): cv.boolean for key in _FEATURES},
        vol.Optional(CONF_VOICE): vol.In(VOICE_MODES),
        vol.Optional(CONF_TIME_FORMAT): vol.In(["12h", "24h"]),
        vol.Optional(CONF_RESET_TIME): vol.Match(TIME_PATTERN),
    },
    extra=vol.PREVENT_EXTRA,
)


def current_setup(options: dict[str, Any]) -> dict[str, Any]:
    """The setup as it applies now, defaults filled in."""
    return {
        CONF_PATIENT_TYPE: options.get(CONF_PATIENT_TYPE, DEFAULT_PATIENT_TYPE),
        CONF_NOTIFY: str(options.get(CONF_NOTIFY) or ""),
        **{key: bool(options.get(key, default)) for key, default in _FEATURES.items()},
        CONF_VOICE: (
            options.get(CONF_VOICE)
            if options.get(CONF_VOICE) in VOICE_MODES
            else DEFAULT_VOICE
        ),
        CONF_TIME_FORMAT: options.get(CONF_TIME_FORMAT, DEFAULT_TIME_FORMAT),
        CONF_RESET_TIME: str(options.get(CONF_RESET_TIME, DEFAULT_RESET_TIME))[:5],
    }


def apply_setup(options: dict[str, Any], changes: dict[str, Any]) -> dict[str, Any]:
    """New options with validated setup changes merged in (raises vol.Invalid)."""
    valid = SETUP_SCHEMA(changes)
    merged = dict(options)
    # Options of extras that no longer exist (the pill-box plan, the
    # per-medication skip buttons) are dropped on the next save.
    for gone in ("plan_view", "skip_buttons"):
        merged.pop(gone, None)
    for key, value in valid.items():
        if key == CONF_NOTIFY:
            value = notify_name(value)
        elif key == CONF_RESET_TIME:
            value = str(value)[:5]
        merged[key] = value
    return _still_reaches(options, merged)
