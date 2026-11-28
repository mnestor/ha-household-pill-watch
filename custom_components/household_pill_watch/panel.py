"""Sidebar panel (fork): "Pill Watch", for every household member.

A plain web component served from this integration. It reads the integration's
entities straight from the frontend's `hass` object and calls its services, so
there is no websocket API behind it; all time logic stays in Python (dose
switches expose scheduled_at / deadline_at / missed).
"""

from __future__ import annotations

import json
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

from .const import DOMAIN

PANEL_URL = "household-pill-watch"
PANEL_ELEMENT = "household-pill-watch-panel"
STATIC_URL = f"/{DOMAIN}_static"
_FRONTEND = Path(__file__).parent / "frontend"
_USERS = f"{DOMAIN}_panel_users"
_STATIC_DONE = f"{DOMAIN}_panel_static"


def _version() -> str:
    manifest = json.loads((Path(__file__).parent / "manifest.json").read_text())
    return str(manifest.get("version", "0"))


async def async_register_panel(hass: HomeAssistant, entry_id: str) -> None:
    """Register the panel when the first patient loads."""
    users: set[str] = hass.data.setdefault(_USERS, set())
    users.add(entry_id)
    if len(users) > 1:
        return
    if not hass.data.get(_STATIC_DONE):
        # Static paths cannot be unregistered, so register them once per run.
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(_FRONTEND), False)]
        )
        hass.data[_STATIC_DONE] = True
    version = await hass.async_add_executor_job(_version)
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL,
        webcomponent_name=PANEL_ELEMENT,
        sidebar_title="Pill Watch",
        sidebar_icon="mdi:pill",
        module_url=f"{STATIC_URL}/{PANEL_ELEMENT}.js?v={version}",
        require_admin=False,
        config={"domain": DOMAIN},
    )


def async_unregister_panel(hass: HomeAssistant, entry_id: str) -> None:
    """Remove the panel when the last patient unloads."""
    users: set[str] = hass.data.get(_USERS, set())
    users.discard(entry_id)
    if not users:
        frontend.async_remove_panel(hass, PANEL_URL)
