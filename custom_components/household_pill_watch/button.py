"""Button platform.

Two button types:
  * a one-tap "refill to full" per tracked medication supply (fires
    EVENT_SUPPLY_REFILL; the matching supply number restocks to its
    configured refill-to amount), and
  * a "Log dose" button per as-needed (PRN) dose (fires EVENT_DOSE_LOGGED;
    the matching supply decrements by its per-dose amount on every press).
    PRN doses have no schedule, so the daily on/off switch never counts them;
    this button records a dose each time it is pressed, which also supports
    meds taken several times a day.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any

import voluptuous as vol
from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import (
    config_validation as cv,
    entity_platform,
    entity_registry as er,
)
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.util import slugify

from .clock_runtime import entity_local, entity_now
from .const import (
    CONF_DOSES,
    CONF_GROUPS,
    CONF_DOSE_UNITS,
    CONF_MEDS,
    CONF_PATIENT,
    CONF_SCHEDULE_TYPE,
    CONF_SUPPLIES,
    CONF_SUPPLY_MED,
    CONF_SUPPLY_REFILL_ADD,
    CONF_SUPPLY_REFILL_TO,
    CONF_TIME,
    DEFAULT_SUPPLY_REFILL_ADD,
    DEFAULT_SUPPLY_REFILL_TO,
    DOMAIN,
    EVENT_DOSE_LOGGED,
    EVENT_SUPPLY_REFILL,
    SCHEDULE_PRN,
    SCHEDULE_RELATIVE,
    SERVICE_SKIP_TODAY,
    CONF_PERSON,
    SERVICE_LOG_DOSE,
    dose_amounts,
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Create a refill button per supply, plus a log-dose button per PRN dose."""
    patient: str = entry.data[CONF_PATIENT]
    supplies: list[dict[str, Any]] = entry.options.get(CONF_SUPPLIES, [])
    doses: list[dict[str, Any]] = entry.options.get(CONF_DOSES, [])

    entities: list[ButtonEntity] = [
        MedicationRefillButton(
            entry,
            patient,
            str(supply[CONF_SUPPLY_MED]).strip(),
            refill_add=bool(
                supply.get(CONF_SUPPLY_REFILL_ADD, DEFAULT_SUPPLY_REFILL_ADD)
            ),
            refill_to=supply.get(CONF_SUPPLY_REFILL_TO, DEFAULT_SUPPLY_REFILL_TO),
        )
        for supply in supplies
    ]
    entities.extend(
        MedicationLogDoseButton(
            entry,
            patient,
            str(dose[CONF_TIME])[:5],
            str(dose[CONF_MEDS]),
            dose.get(CONF_DOSE_UNITS),
            dose_amounts(dose, entry.options.get(CONF_GROUPS)),
        )
        for dose in doses
        if (dose.get(CONF_SCHEDULE_TYPE) or "") == SCHEDULE_PRN
    )
    # Fork: Remind me here (saves the phone's spot as a temporary alert place).
    if entry.options.get(CONF_PERSON):
        entities.append(RemindMeHereButton(entry, patient))
    # Fork: a Skip button per scheduled dose for a person-linked patient, so a
    # watch notification (entity-action buttons only) can skip the dose.
    if entry.options.get(CONF_PERSON):
        entities.extend(
            MedicationDoseSkipTodayButton(
                entry, patient, str(dose[CONF_TIME])[:5], str(dose[CONF_MEDS])
            )
            for dose in doses
            if (dose.get(CONF_SCHEDULE_TYPE) or "")
            not in (SCHEDULE_PRN, SCHEDULE_RELATIVE)
        )
    async_add_entities(entities)

    # Service to log a PRN dose at a specified time (the "Specify Time" counterpart
    # to tapping the Log dose button, which records "now"). Target a Log dose button.
    platform = entity_platform.async_get_current_platform()
    platform.async_register_entity_service(
        SERVICE_LOG_DOSE,
        {vol.Optional("taken_at"): cv.datetime},
        "async_log_dose",
    )


class MedicationRefillButton(ButtonEntity):
    """One-tap restock of a medication supply.

    Reflects the supply's refill mode so it is discoverable at a glance: an
    "add" (package) button carries a distinct icon, and both modes expose
    `refill_mode` / `refill_amount` attributes. The name (and therefore the
    entity id) stays `<med> refill` in either mode, so automations targeting the
    button keep working when the mode is changed.
    """

    _attr_should_poll = False
    _attr_has_entity_name = True

    def __init__(
        self,
        entry: ConfigEntry,
        patient: str,
        med: str,
        refill_add: bool = DEFAULT_SUPPLY_REFILL_ADD,
        refill_to: float = DEFAULT_SUPPLY_REFILL_TO,
    ) -> None:
        self._patient = patient
        self._med = med
        self._refill_add = refill_add
        self._refill_to = refill_to
        self._attr_name = f"{med} refill"
        self._attr_icon = "mdi:package-variant-plus" if refill_add else "mdi:refresh"
        self._attr_unique_id = f"{entry.entry_id}_refill_{slugify(med)}"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, entry.entry_id)},
            "name": patient,
            "manufacturer": "Household Pill Watch",
        }

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose the patient/med (for dashboard filtering) and the refill mode."""
        return {
            "patient": self._patient,
            "medication": self._med,
            "refill_mode": "add" if self._refill_add else "set",
            "refill_amount": self._refill_to,
        }

    async def async_press(self) -> None:
        """Tell the matching supply to restock (set-to or add, per its config)."""
        self.hass.bus.async_fire(
            EVENT_SUPPLY_REFILL,
            {"patient": self._patient, "medication": self._med},
        )


class MedicationLogDoseButton(ButtonEntity):
    """Record one as-needed (PRN) dose; decrements supply on every press."""

    _attr_should_poll = False
    _attr_has_entity_name = True
    _attr_icon = "mdi:pill"

    def __init__(
        self,
        entry: ConfigEntry,
        patient: str,
        time: str,
        meds: str,
        dose_units: float = 0,
        amounts: dict[str, float] | None = None,
    ) -> None:
        self._patient = patient
        self._meds = meds
        self._dose_units = float(dose_units or 0)
        # How many of each medication one logged dose uses, where stated.
        self._amounts = dict(amounts or {})
        self._attr_name = f"Log {meds} dose"
        self._attr_unique_id = f"{entry.entry_id}_logdose_{slugify(time + '_' + meds)}"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, entry.entry_id)},
            "name": patient,
            "manufacturer": "Household Pill Watch",
        }

    async def async_press(self) -> None:
        """Log one dose taken now (button tap); records the current time."""
        await self.async_log_dose(taken_at=None)

    async def async_log_dose(self, taken_at: datetime | None = None) -> None:
        """Log one dose taken, optionally at a specified time.

        `taken_at` lets you record a dose that was taken earlier than now (the
        "Specify Time" counterpart to a plain button tap). Matching supplies
        decrement by their per-dose amount on every call. The recorded time is
        carried on the event as `logged_at` (ISO), which the "last taken" sensor
        reads.
        """
        when = entity_local(self, taken_at) if taken_at else entity_now(self)
        self.hass.bus.async_fire(
            EVENT_DOSE_LOGGED,
            {
                "patient": self._patient,
                "medications": self._meds,
                "dose_units": self._dose_units,
                "amounts": self._amounts,
                "logged_at": when.isoformat(),
            },
        )


class MedicationDoseSkipTodayButton(ButtonEntity):
    """Fork: skip one scheduled dose for today (its skip_today), as a button.

    Wrist Assistant notification buttons can only act on entities, so this is
    what a watch's Skip button presses. Taken needs no button: pressing the dose
    switch itself (off -> on) marks it given.
    """

    _attr_has_entity_name = True
    _attr_icon = "mdi:debug-step-over"

    def __init__(self, entry: ConfigEntry, patient: str, time: str, meds: str) -> None:
        base = slugify(time + "_" + meds)
        self._parent_unique_id = f"{entry.entry_id}_{base}"
        self._attr_name = f"Skip {time} ({meds})"
        self._attr_unique_id = f"{entry.entry_id}_skiptoday_{base}"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, entry.entry_id)},
            "name": patient,
            "manufacturer": "Household Pill Watch",
        }

    async def async_press(self) -> None:
        parent = er.async_get(self.hass).async_get_entity_id(
            "switch", DOMAIN, self._parent_unique_id
        )
        if not parent:
            return
        await self.hass.services.async_call(
            DOMAIN, SERVICE_SKIP_TODAY, {"entity_id": parent}, blocking=True
        )


class RemindMeHereButton(ButtonEntity):
    """Fork: save the phone's current position as a temporary alert place."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:map-marker-plus"

    def __init__(self, entry: ConfigEntry, patient: str) -> None:
        self._entry_id = entry.entry_id
        self._attr_name = "Remind me here"
        self._attr_unique_id = f"{entry.entry_id}_remind_me_here"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, entry.entry_id)},
            "name": patient,
            "manufacturer": "Household Pill Watch",
        }

    async def async_press(self) -> None:
        from .alerts import DATA_ALERTS

        alerts = self.hass.data.get(DATA_ALERTS, {}).get(self._entry_id)
        if alerts is not None and alerts.add_place_here() is None:
            raise HomeAssistantError(
                "The phone has not reported a location, so this spot was not saved"
            )
