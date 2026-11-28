"""Step 3.5: the sidebar panel is registered and its script is served."""

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.household_pill_watch.const import DOMAIN

PANEL = "household-pill-watch"


async def _entry(hass: HomeAssistant, name: str) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=name,
        data={"patient": name},
        options={"doses": [], "notify": "x"},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_panel_registered_for_everyone(hass: HomeAssistant, hass_client) -> None:
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "frontend", {})
    await _entry(hass, "Mike")
    panels = hass.data["frontend_panels"]
    assert PANEL in panels
    panel = panels[PANEL]
    assert panel.sidebar_title == "Pill Watch"
    assert panel.require_admin is False
    url = panel.config["_panel_custom"]["module_url"]
    client = await hass_client()
    resp = await client.get(url.split("?")[0])
    assert resp.status == 200
    assert "household-pill-watch-panel" in await resp.text()


async def test_panel_removed_with_last_patient(hass: HomeAssistant) -> None:
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "frontend", {})
    first = await _entry(hass, "Mike")
    second = await _entry(hass, "Sonia")
    await hass.config_entries.async_unload(first.entry_id)
    assert PANEL in hass.data["frontend_panels"]
    await hass.config_entries.async_unload(second.entry_id)
    assert PANEL not in hass.data.get("frontend_panels", {})
