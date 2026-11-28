"""Remove a dose's or supply's entities from the registry when it goes away,
so nothing lingers as "unavailable". Shared by the settings screens and the
panel API."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.util import slugify

from .const import (
    CONF_ASK_UNITS,
    CONF_DOSES,
    CONF_MEDS,
    CONF_PAUSE_SWITCHES,
    CONF_PLAN_VIEW,
    CONF_SCHEDULE_TYPE,
    CONF_SKIP_BUTTONS,
    CONF_STREAK,
    CONF_SUPPLY_MED,
    CONF_TIME,
    DOMAIN,
    SCHEDULE_PRN,
    dose_max_per_day,
    dose_min_interval_hours,
    partial_skip_meds,
)


def _slug(dose: dict[str, Any]) -> str:
    return slugify(
        str(dose.get(CONF_TIME, ""))[:5] + "_" + str(dose.get(CONF_MEDS, ""))
    )


def dose_aux_ids(
    entry: ConfigEntry, dose: dict[str, Any], include_all: bool = False
) -> set[tuple[str, str]]:
    """(domain, unique_id) of a dose's entities other than its switch. With
    include_all every possible one, so a full prune catches drifted options."""
    slug, eid = _slug(dose), entry.entry_id
    meds = str(dose.get(CONF_MEDS, ""))
    stype = dose.get(CONF_SCHEDULE_TYPE) or ""
    ids: set[tuple[str, str]] = set()
    if include_all or stype == SCHEDULE_PRN:
        ids.add(("button", f"{eid}_logdose_{slug}"))
        ids.add(("sensor", f"{eid}_lasttaken_{slug}"))
        ids.add(("sensor", f"{eid}_dosestoday_{slug}"))
        ids.add(("sensor", f"{eid}_daysmonth_{slug}"))
        if include_all or dose_min_interval_hours(dose) or dose_max_per_day(dose):
            ids.add(("binary_sensor", f"{eid}_doseguard_{slug}"))
    if include_all or stype != SCHEDULE_PRN:
        ids.add(("button", f"{eid}_skiptoday_{slug}"))
        if include_all or dose.get(CONF_ASK_UNITS):
            ids.add(("number", f"{eid}_amount_{slug}"))
        if include_all or entry.options.get(CONF_SKIP_BUTTONS):
            for med in partial_skip_meds(meds, stype):
                ids.add(("button", f"{eid}_skipbtn_{slug}_{slugify(med)}"))
        if include_all or entry.options.get(CONF_PAUSE_SWITCHES):
            ids.add(("switch", f"{eid}_pause_{slug}"))
    return ids


def _remove(hass: HomeAssistant, targets) -> None:
    registry = er.async_get(hass)
    for domain, unique_id in targets:
        entity_id = registry.async_get_entity_id(domain, DOMAIN, unique_id)
        if entity_id:
            registry.async_remove(entity_id)


def prune_dose_entities(
    hass: HomeAssistant, entry: ConfigEntry, dose: dict[str, Any]
) -> None:
    """A removed dose, or one whose time/medications changed (new entity ids)."""
    targets = {("switch", f"{entry.entry_id}_{_slug(dose)}")}
    targets |= dose_aux_ids(entry, dose, include_all=True)
    _remove(hass, targets)


def prune_stale_dose_entities(
    hass: HomeAssistant, entry: ConfigEntry, old: dict[str, Any], new: dict[str, Any]
) -> None:
    """An in-place edit: drop auxiliary entities the new dose no longer creates
    (the switch is kept so its state survives)."""
    _remove(hass, dose_aux_ids(entry, old) - dose_aux_ids(entry, new))


def prune_supply_entities(
    hass: HomeAssistant, entry: ConfigEntry, supply: dict[str, Any]
) -> None:
    slug = slugify(str(supply.get(CONF_SUPPLY_MED, "")).strip())
    eid = entry.entry_id
    _remove(
        hass, [("number", f"{eid}_supply_{slug}"), ("button", f"{eid}_refill_{slug}")]
    )


def prune_feature_entities(
    hass: HomeAssistant,
    entry: ConfigEntry,
    old: dict[str, Any],
    new: dict[str, Any],
) -> None:
    """Remove the entities of an optional feature that was just turned off, so
    they do not linger as unavailable. Turning pause switches off also resumes
    every dose (dose switches ignore a paused flag while the option is off);
    the streak's history store stays, so turning it back on resumes it."""
    eid = entry.entry_id
    targets: list[tuple[str, str]] = []
    if old.get(CONF_PLAN_VIEW) and not new.get(CONF_PLAN_VIEW):
        targets += [("number", f"{eid}_planoffset"), ("sensor", f"{eid}_plan")]
    if old.get(CONF_STREAK) and not new.get(CONF_STREAK):
        targets.append(("sensor", f"{eid}_streak"))
    if old.get(CONF_PAUSE_SWITCHES) and not new.get(CONF_PAUSE_SWITCHES):
        targets += [
            ("switch", f"{eid}_pause_{_slug(dose)}")
            for dose in old.get(CONF_DOSES) or []
        ]
    _remove(hass, targets)


_DOSE_PREFIXES = (
    "",
    "pause_",
    "skiptoday_",
    "logdose_",
    "lasttaken_",
    "dosestoday_",
    "daysmonth_",
    "doseguard_",
    "amount_",
)


def _rekey(hass: HomeAssistant, entry: ConfigEntry, swap) -> None:
    """Give this entry's entities new unique ids (swap: old rest -> new rest or
    None), so the same entities, with their state and history, carry on."""
    registry = er.async_get(hass)
    prefix = f"{entry.entry_id}_"
    for e in list(er.async_entries_for_config_entry(registry, entry.entry_id)):
        rest = str(e.unique_id).removeprefix(prefix)
        new_rest = swap(rest)
        if not new_rest or new_rest == rest:
            continue
        taken = registry.async_get_entity_id(e.domain, DOMAIN, prefix + new_rest)
        if taken is None:
            registry.async_update_entity(e.entity_id, new_unique_id=prefix + new_rest)


def rekey_dose_entities(
    hass: HomeAssistant, entry: ConfigEntry, old: dict[str, Any], new: dict[str, Any]
) -> None:
    """A dose whose medications were renamed keeps its entities."""
    old_slug, new_slug = _slug(old), _slug(new)

    def swap(rest: str) -> str | None:
        for prefix in _DOSE_PREFIXES:
            base = prefix + old_slug
            if rest == base:
                return prefix + new_slug
            tail = rest.removeprefix(base + "_r")
            if rest.startswith(base + "_r") and tail.isdigit():
                return f"{prefix}{new_slug}_r{tail}"
        return None

    _rekey(hass, entry, swap)


def rekey_supply_entities(
    hass: HomeAssistant, entry: ConfigEntry, old_med: str, new_med: str
) -> None:
    """A renamed medication keeps its supply counter (and its count)."""
    old_slug, new_slug = slugify(old_med.strip()), slugify(new_med.strip())
    names = {f"supply_{old_slug}": f"supply_{new_slug}"}
    names[f"refill_{old_slug}"] = f"refill_{new_slug}"
    _rekey(hass, entry, names.get)
