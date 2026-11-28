"""Diagnostics for the Household Pill Watch integration.

Downloadable from the entry's page, and meant to be attached to a bug report.
So it carries the shape of the setup (schedules, counts, settings, entity
states) and none of what identifies anyone: no names of people, pets, phones,
places or doctors, and medications and groups only as "medication_1",
"group_1", the same number wherever the same one appears.
"""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from .const import (
    CONF_ALERT_ZONES,
    CONF_AMOUNTS,
    CONF_CARETAKERS,
    CONF_DOSE_ID,
    CONF_DOSES,
    CONF_GROUP_MEDS,
    CONF_GROUP_NAME,
    CONF_GROUPS,
    CONF_MED_BRAND,
    CONF_MED_DOSAGE,
    CONF_MED_FULL_NAME,
    CONF_MED_NAME,
    CONF_MED_PRESCRIBED_FOR,
    CONF_MED_PRESCRIBER,
    CONF_MED_STRENGTH,
    CONF_MEDICATIONS,
    CONF_MEDS,
    CONF_NOTIFY,
    CONF_PATIENT,
    CONF_PERSON,
    CONF_PHONE_DEVICE,
    CONF_SUPPLIES,
    CONF_SUPPLY_MED,
    CONF_TRAVELS_WITH,
    CONF_WATCH_DEVICE,
    split_medications,
)

REDACTED = "**REDACTED**"
# Who and where: replaced outright.
_PRIVATE = {
    CONF_PATIENT,
    CONF_PERSON,
    CONF_PHONE_DEVICE,
    CONF_NOTIFY,
    CONF_CARETAKERS,
    CONF_TRAVELS_WITH,
    CONF_WATCH_DEVICE,
    CONF_ALERT_ZONES,
    CONF_DOSE_ID,  # made from the medication names
    CONF_MED_FULL_NAME,
    CONF_MED_STRENGTH,
    CONF_MED_BRAND,
    CONF_MED_PRESCRIBED_FOR,
    CONF_MED_DOSAGE,
    CONF_MED_PRESCRIBER,
}
# Entities whose state is a count, a time or on/off. A sensor's state can be a
# medication list or a place and a select's a phone's name, so those are not kept.
_STATES_KEPT = {"switch", "binary_sensor", "number", "button"}


class _Names:
    """Stand-ins for medication and group names, stable within one dump."""

    def __init__(self, options: dict[str, Any]) -> None:
        self._known: dict[str, str] = {}
        self._count = {"group": 0, "medication": 0}
        for group in options.get(CONF_GROUPS) or []:
            self._add(group.get(CONF_GROUP_NAME), "group")
        for med in options.get(CONF_MEDICATIONS) or []:
            self._add(med.get(CONF_MED_NAME), "medication")

    def _add(self, name: Any, kind: str) -> str:
        key = str(name or "").strip().lower()
        if key not in self._known:
            self._count[kind] += 1
            self._known[key] = f"{kind}_{self._count[kind]}"
        return self._known[key]

    def one(self, name: Any) -> str:
        return self._add(name, "medication")

    def listed(self, meds: Any) -> str:
        return ", ".join(self.one(m) for m in split_medications(str(meds or "")))

    def amounts(self, amounts: Any) -> dict[str, Any]:
        return {self.one(k): v for k, v in (amounts or {}).items()}


def _record(record: dict[str, Any], names: _Names) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for key, value in record.items():
        if key in _PRIVATE:
            out[key] = REDACTED if value else value
        elif key in (CONF_MEDS, CONF_GROUP_MEDS):
            # A dose lists its medications in one string, a group in a list.
            out[key] = (
                [names.one(m) for m in value]
                if isinstance(value, list)
                else names.listed(value)
            )
        elif key in (CONF_MED_NAME, CONF_SUPPLY_MED, CONF_GROUP_NAME):
            out[key] = names.one(value)
        elif key == CONF_AMOUNTS:
            out[key] = names.amounts(value)
        else:
            out[key] = value
    return out


def _options(options: dict[str, Any]) -> dict[str, Any]:
    names = _Names(options)
    out = _record(
        {
            k: v
            for k, v in options.items()
            if k not in (CONF_DOSES, CONF_GROUPS, CONF_SUPPLIES, CONF_MEDICATIONS)
        },
        names,
    )
    for key in (CONF_GROUPS, CONF_MEDICATIONS, CONF_SUPPLIES, CONF_DOSES):
        out[key] = [_record(dict(r), names) for r in options.get(key) or []]
    return out


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry, with nobody and nothing named."""
    entities = []
    for ent in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id):
        state = hass.states.get(ent.entity_id)
        # Entity ids and unique ids are made from names, and attributes hold
        # medication lists and places: only the kind, the state and which
        # attributes exist are kept.
        entities.append(
            {
                "domain": ent.domain,
                "disabled": ent.disabled_by is not None,
                "state": (
                    None
                    if state is None
                    else state.state if ent.domain in _STATES_KEPT else REDACTED
                ),
                "attributes": sorted(state.attributes) if state else [],
            }
        )
    return {
        "data": _record(dict(entry.data), _Names({})),
        "options": _options(dict(entry.options)),
        "entities": sorted(entities, key=lambda e: e["domain"]),
    }
