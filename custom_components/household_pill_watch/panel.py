"""Sidebar panel: "Pill Watch", for every household member.

A web component served from this integration. It shows live state from the
frontend's `hass` object, calls services to mark doses, and manages doses,
supplies, medications and settings through the websocket API (websocket.py).
All time logic stays in Python (dose switches expose scheduled_at /
deadline_at / missed).
"""

from __future__ import annotations

import json
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

from .const import DOMAIN, PANEL_URL

PANEL_ELEMENT = "household-pill-watch-panel"
STATIC_URL = f"/{DOMAIN}_static"
_FRONTEND = Path(__file__).parent / "frontend"
_REGISTERED = f"{DOMAIN}_panel_registered"
_STATIC_DONE = f"{DOMAIN}_panel_static"


def _version() -> str:
    manifest = json.loads((Path(__file__).parent / "manifest.json").read_text())
    return str(manifest.get("version", "0"))


async def async_register_panel(hass: HomeAssistant) -> None:
    """Register the panel once, when the first patient loads.

    It stays registered while patients reload: every save reloads its entry,
    and removing the panel even for a moment makes the browser leave it for
    the default dashboard. It goes only when the last patient is deleted."""
    if hass.data.get(_REGISTERED):
        return
    hass.data[_REGISTERED] = True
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


def async_remove_panel_if_unused(hass: HomeAssistant) -> None:
    """Remove the panel once no patient is left (called when one is deleted)."""
    if hass.config_entries.async_entries(DOMAIN) or not hass.data.pop(
        _REGISTERED, None
    ):
        return
    frontend.async_remove_panel(hass, PANEL_URL)
