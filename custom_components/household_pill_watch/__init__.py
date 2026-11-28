"""The Household Pill Watch integration.

One config entry per patient. Each entry creates a switch per dose (on = given
today) and a binary sensor that is on when all of that patient's doses are
given. Reminders/notifications are handled by companion automations that read
the dose switches (see companion-automations.yaml).
"""

from __future__ import annotations

import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import Event, HomeAssistant, State, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util
from homeassistant.util import slugify

from .alerts import DATA_ALERTS, PatientAlerts
from .panel import async_register_panel, async_remove_panel_if_unused
from .websocket import async_register as websocket_register
from .clock_runtime import DATA_CLOCKS, async_notify_zone_change
from .const import (
    CONF_DOSES,
    CONF_GROUP_MEDS,
    CONF_GROUPS,
    CONF_MED_NAME,
    CONF_MEDICATIONS,
    CONF_MEDS,
    CONF_PATIENT,
    CONF_PHONE_DEVICE,
    CONF_SUPPLIES,
    CONF_SUPPLY_MED,
    CONF_TRAVELS_WITH,
    DOMAIN,
    WHEREABOUTS_TRAVELLING,
    meds_contains,
)
from .patient_clock import TIME_ZONE_ATTR, PatientClock, pick_geocoded_entity
from .pet_runtime import DATA_CLOCK_REFRESH, caretaker_phone, get_whereabouts

_LOGGER = logging.getLogger(__name__)
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
_CLOCK_STORE_VERSION = 1

PLATFORMS: list[Platform] = [
    Platform.SWITCH,
    Platform.BINARY_SENSOR,
    Platform.NUMBER,
    Platform.BUTTON,
    Platform.SENSOR,
    Platform.CALENDAR,
    Platform.SELECT,
]


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Register the websocket API used by the panel's Settings area."""
    websocket_register(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up a patient entry."""
    # The clock must exist before the platforms, whose daily timers read it.
    await _async_setup_clock(hass, entry)
    # Alerts (step 3): created before the platforms so the sensor platform can
    # attach its Alerts sensor, started after so the dose switches exist.
    alerts = PatientAlerts(hass, entry)
    await alerts.async_load()
    hass.data.setdefault(DATA_ALERTS, {})[entry.entry_id] = alerts
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    alerts.start()
    entry.async_on_unload(alerts.stop)
    if "frontend" in hass.config.components and getattr(hass, "http", None):
        await async_register_panel(hass)
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    _check_supply_issues(hass, entry)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a patient entry."""
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        hass.data.get(DATA_CLOCKS, {}).pop(entry.entry_id, None)
        hass.data.get(DATA_ALERTS, {}).pop(entry.entry_id, None)
        hass.data.get(DATA_CLOCK_REFRESH, {}).pop(entry.entry_id, None)
    return unloaded


def _clock_store(hass: HomeAssistant, entry_id: str) -> Store:
    """Persists the patient's last valid time zone across restarts."""
    return Store(hass, _CLOCK_STORE_VERSION, f"{DOMAIN}.{entry_id}.clock")


async def _async_setup_clock(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Give a phone-linked patient their own clock (fork feature).

    The clock follows the "Time Zone" attribute of the phone's Geocoded Location
    sensor. A patient with no phone keeps Home Assistant's zone (no clock), so
    unlinked patients and pets behave exactly as upstream.
    """
    device_id = entry.options.get(CONF_PHONE_DEVICE)
    pet = False
    if not device_id and entry.options.get(CONF_TRAVELS_WITH):
        # A pet: its clock follows the "travels with" caretaker's phone, but
        # only while its whereabouts is Travelling.
        device_id = caretaker_phone(hass, entry.options[CONF_TRAVELS_WITH])
        pet = True
    if not device_id:
        return
    store = _clock_store(hass, entry.entry_id)
    saved = await store.async_load() or {}
    clock = PatientClock(dt_util.get_default_time_zone(), saved.get("last_valid"))
    hass.data.setdefault(DATA_CLOCKS, {})[entry.entry_id] = clock

    geocoded = pick_geocoded_entity(er.async_get(hass).entities.values(), device_id)
    if geocoded is None:
        _LOGGER.warning(
            "%s: the linked phone has no enabled Geocoded Location sensor; "
            "doses use %s until it does",
            entry.data.get(CONF_PATIENT),
            clock.time_zone_name,
        )
        return

    @callback
    def _apply(state: State | None) -> None:
        if pet and get_whereabouts(hass, entry.entry_id) != WHEREABOUTS_TRAVELLING:
            if clock.reset():
                async_notify_zone_change(hass, entry.entry_id)
            return
        if state is None:
            return
        before = clock.last_valid
        changed = clock.update(state.attributes.get(TIME_ZONE_ATTR))
        if clock.last_valid != before:
            hass.async_create_task(store.async_save({"last_valid": clock.last_valid}))
        if changed:
            async_notify_zone_change(hass, entry.entry_id)

    _apply(hass.states.get(geocoded))
    hass.data.setdefault(DATA_CLOCK_REFRESH, {})[entry.entry_id] = lambda: _apply(
        hass.states.get(geocoded)
    )

    @callback
    def _on_change(event: Event) -> None:
        _apply(event.data.get("new_state"))

    entry.async_on_unload(async_track_state_change_event(hass, [geocoded], _on_change))


async def _async_update_listener(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload when doses are added/removed in the options flow."""
    await hass.config_entries.async_reload(entry.entry_id)


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Clear this patient's repair issues and crash-safe dose store on removal."""
    from .switch import _given_store

    await _given_store(hass, entry.entry_id).async_remove()
    await _clock_store(hass, entry.entry_id).async_remove()
    await Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.places").async_remove()
    async_remove_panel_if_unused(hass)
    registry = ir.async_get(hass)
    prefix = f"supply_no_dose_{entry.entry_id}_"
    for dom, issue_id in list(registry.issues):
        if dom == DOMAIN and issue_id.startswith(prefix):
            ir.async_delete_issue(hass, DOMAIN, issue_id)


@callback
def _check_supply_issues(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Warn (in Repairs) about a tracked supply whose medication matches no
    dose, since it would then never decrement. Reconciles against the issue
    registry on every reload, so cleared/renamed supplies drop their warning."""
    patient = entry.data[CONF_PATIENT]
    meds_strings = [d.get(CONF_MEDS, "") for d in entry.options.get(CONF_DOSES, [])]
    groups = entry.options.get(CONF_GROUPS)
    # A supply for a medication that is on the list but on no dose yet is
    # normal (it is tracked first, scheduled later); only a name that matches
    # nothing at all is worth a warning.
    listed = {
        str(m.get(CONF_MED_NAME, "")).strip().lower()
        for m in entry.options.get(CONF_MEDICATIONS) or []
    } | {
        str(m).strip().lower()
        for g in groups or []
        for m in g.get(CONF_GROUP_MEDS) or []
    }
    prefix = f"supply_no_dose_{entry.entry_id}_"
    current: set[str] = set()
    for supply in entry.options.get(CONF_SUPPLIES, []):
        med = str(supply.get(CONF_SUPPLY_MED, "")).strip()
        if not med or any(meds_contains(ms, med, groups) for ms in meds_strings):
            continue
        if med.lower() in listed:
            continue  # on the medication list, just not on a dose yet
        issue_id = f"{prefix}{slugify(med)}"
        current.add(issue_id)
        ir.async_create_issue(
            hass,
            DOMAIN,
            issue_id,
            is_fixable=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key="supply_no_matching_dose",
            translation_placeholders={"medication": med, "patient": patient},
        )
    registry = ir.async_get(hass)
    for dom, issue_id in list(registry.issues):
        if dom == DOMAIN and issue_id.startswith(prefix) and issue_id not in current:
            ir.async_delete_issue(hass, DOMAIN, issue_id)
