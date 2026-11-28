"""Select entities (fork): where alerts go, and which phone the patient follows.

Entities, not settings screens, so any household member can change them from a
dashboard without being a Home Assistant admin.
"""

from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from .alerts import DATA_ALERTS, PatientAlerts
from .const import CONF_PATIENT, CONF_PERSON, CONF_PHONE_DEVICE, DOMAIN
from .patient_clock import phone_devices_for_person


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    alerts: PatientAlerts | None = hass.data.get(DATA_ALERTS, {}).get(entry.entry_id)
    if alerts is None:
        return
    entities: list[SelectEntity] = [AlertTargetSelect(entry, alerts)]
    if entry.options.get(CONF_PERSON):
        entities.append(PhoneSelect(hass, entry))
    async_add_entities(entities)


def _device_info(entry: ConfigEntry) -> dict:
    return {
        "identifiers": {(DOMAIN, entry.entry_id)},
        "name": entry.data[CONF_PATIENT],
        "manufacturer": "Household Pill Watch",
    }


class AlertTargetSelect(SelectEntity, RestoreEntity):
    """Phone / Watch / Both."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_icon = "mdi:bell-cog-outline"
    _attr_translation_key = "alert_to"

    def __init__(self, entry: ConfigEntry, alerts: PatientAlerts) -> None:
        self._alerts = alerts
        self._attr_name = "Alert to"
        self._attr_unique_id = f"{entry.entry_id}_alert_to"
        self._attr_device_info = _device_info(entry)

    @property
    def options(self) -> list[str]:
        return self._alerts.target_options()

    @property
    def current_option(self) -> str:
        return self._alerts.target

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        if last is not None and last.state in self.options:
            self._alerts.target = last.state

    async def async_select_option(self, option: str) -> None:
        self._alerts.target = option
        self.async_write_ha_state()


class PhoneSelect(SelectEntity):
    """Which of the person's phones the doses follow (time zone, location)."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_icon = "mdi:cellphone-marker"

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self._entry = entry
        self._attr_name = "Phone"
        self._attr_unique_id = f"{entry.entry_id}_phone"
        self._attr_device_info = _device_info(entry)

    def _phones(self) -> dict[str, str]:
        """Device name -> device id, for the person's Companion app devices."""
        person = self._entry.options.get(CONF_PERSON)
        state = self.hass.states.get(person) if person else None
        trackers = state.attributes.get("device_trackers") if state else None
        devices = phone_devices_for_person(
            trackers, er.async_get(self.hass).entities.values()
        )
        reg = dr.async_get(self.hass)
        names: dict[str, str] = {}
        for device_id in devices:
            device = reg.async_get(device_id)
            label = (device.name_by_user or device.name) if device else None
            names[label or device_id] = device_id
        return names

    @property
    def options(self) -> list[str]:
        return list(self._phones())

    @property
    def current_option(self) -> str | None:
        current = self._entry.options.get(CONF_PHONE_DEVICE)
        return next((n for n, d in self._phones().items() if d == current), None)

    async def async_select_option(self, option: str) -> None:
        device_id = self._phones().get(option)
        if device_id is None or device_id == self._entry.options.get(CONF_PHONE_DEVICE):
            return
        self.hass.config_entries.async_update_entry(
            self._entry, options={**self._entry.options, CONF_PHONE_DEVICE: device_id}
        )
