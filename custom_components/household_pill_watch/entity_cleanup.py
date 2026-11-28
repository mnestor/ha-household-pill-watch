"""Keep the entity registry in step with what a person or pet has: remove
entities nothing provides any more, and carry entities over when a rename
changes their unique ids."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_platform
from homeassistant.helpers import entity_registry as er
from homeassistant.util import slugify

from .edit_logic import dose_key
from .const import (
    DOMAIN,
)


def remove_unprovided_entities(
    hass: HomeAssistant, entry: ConfigEntry, platforms: list[str]
) -> None:
    """Remove this entry's registry entities that nothing provides any more:
    those of a deleted dose or supply, of an extra that was switched off, or of
    a feature a newer version no longer has. Called once the platforms have set
    up, which is after every save, since a save reloads the entry.

    An entity the user disabled stays (it is not provided because they asked).
    If any platform failed to set up, nothing is removed."""
    provided: set[str] = set()
    loaded: set[str] = set()
    for platform in entity_platform.async_get_platforms(hass, DOMAIN):
        if platform.config_entry is not None and (
            platform.config_entry.entry_id == entry.entry_id
        ):
            loaded.add(platform.domain)
            provided |= set(platform.entities)
    if loaded != {str(p) for p in platforms}:
        return
    registry = er.async_get(hass)
    for e in er.async_entries_for_config_entry(registry, entry.entry_id):
        if e.disabled_by is None and e.entity_id not in provided:
            registry.async_remove(e.entity_id)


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
    old_slug, new_slug = dose_key(old), dose_key(new)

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
