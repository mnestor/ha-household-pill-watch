"""Step 3.5: the sidebar panel is registered and its script is served."""

from unittest.mock import patch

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


async def test_saving_the_only_patient_never_drops_the_panel(
    hass: HomeAssistant,
) -> None:
    """Every save reloads the entry. If the panel were removed while it
    reloads, the browser would be thrown out to the default dashboard."""
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "frontend", {})
    entry = await _entry(hass, "Mike")
    with patch(
        "homeassistant.components.frontend.async_remove_panel"
    ) as remove_panel:
        hass.config_entries.async_update_entry(
            entry, options={**entry.options, "nag_interval": 15}
        )
        await hass.async_block_till_done()  # the update listener reloads it
    remove_panel.assert_not_called()
    assert PANEL in hass.data["frontend_panels"]


async def test_panel_removed_with_last_patient(hass: HomeAssistant) -> None:
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "frontend", {})
    first = await _entry(hass, "Mike")
    second = await _entry(hass, "Sonia")
    await hass.config_entries.async_remove(first.entry_id)
    await hass.async_block_till_done()
    assert PANEL in hass.data["frontend_panels"]
    await hass.config_entries.async_remove(second.entry_id)
    await hass.async_block_till_done()
    assert PANEL not in hass.data.get("frontend_panels", {})
    # Adding someone again brings it back.
    await _entry(hass, "Sonia")
    assert PANEL in hass.data["frontend_panels"]
