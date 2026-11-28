"""Websocket API for the panel's Settings area (this project's settings only)."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import CONF_PATIENT, CONF_PATIENT_TYPE, DOMAIN
from .settings import apply_settings, current_settings


@callback
def async_register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_get_settings)
    websocket_api.async_register_command(hass, ws_update_settings)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/settings/get"})
@callback
def ws_get_settings(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Every patient's settings (readable by any logged-in user)."""
    connection.send_result(
        msg["id"],
        [
            {
                "entry_id": entry.entry_id,
                "patient": entry.data.get(CONF_PATIENT, entry.title),
                "patient_type": entry.options.get(CONF_PATIENT_TYPE, "person"),
                "settings": current_settings(dict(entry.options)),
            }
            for entry in hass.config_entries.async_entries(DOMAIN)
        ],
    )


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/settings/update",
        vol.Required("entry_id"): str,
        vol.Required("settings"): dict,
    }
)
@callback
def ws_update_settings(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Change a patient's settings (admins only); the patient reloads."""
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    if entry is None or entry.domain != DOMAIN:
        connection.send_error(msg["id"], "not_found", "No such patient")
        return
    try:
        options = apply_settings(dict(entry.options), msg["settings"])
    except vol.Invalid as err:
        connection.send_error(msg["id"], "invalid_format", str(err))
        return
    hass.config_entries.async_update_entry(entry, options=options)
    connection.send_result(msg["id"], current_settings(options))
