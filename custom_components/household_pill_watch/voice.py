"""What voice assistants may see of a person or pet.

Home Assistant exposes every new switch to Assist, Alexa and Google by default,
which would let "turn on all switches" mark a dose taken. So nothing of a
person is exposed unless an administrator says so in Setup:

- "Voice assistants can mark": nothing, only the doses that use a group (the
  assistant then hears "Evening pills" and never a medication's name), or
  every scheduled dose. A dose is one switch.
- "Also let them log as-needed medications": each one's Log button. Not the
  switch behind an as-needed medication, which neither counts the dose nor
  takes it off the supply; that switch is never exposed.

Each entity is set once, and again only when the answer changes: a choice made
afterwards on Home Assistant's own Expose page is left alone.

Not covered, because each keeps its own list of what it shares: the HomeKit
Bridge, and Alexa or Google Assistant set up by hand in YAML instead of
through Home Assistant Cloud.
"""

from __future__ import annotations

import re
from typing import Any

from homeassistant.components.homeassistant.exposed_entities import (
    DATA_EXPOSED_ENTITIES,
    KNOWN_ASSISTANTS,
    async_expose_entity,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from .const import (
    CONF_DOSES,
    CONF_GROUP_NAME,
    CONF_GROUPS,
    CONF_MEDS,
    CONF_SCHEDULE_TYPE,
    CONF_VOICE,
    CONF_VOICE_AS_NEEDED,
    DEFAULT_VOICE_AS_NEEDED,
    DOMAIN,
    SCHEDULE_PRN,
    VOICE_ALL,
    VOICE_GROUPS,
    split_medications,
)
from .edit_logic import dose_ident

_APPLIED = "voice"  # in the entity's own options: what was last set here
_LOG = "logdose_"
_LEG = re.compile(r"_r\d+$")  # one occurrence of a several-a-day dose


def exposed_keys(options: dict[str, Any]) -> set[tuple[str, str]]:
    """(domain, dose id) of what these settings let a voice assistant use."""
    mode = options.get(CONF_VOICE)
    as_needed = bool(options.get(CONF_VOICE_AS_NEEDED, DEFAULT_VOICE_AS_NEEDED))
    groups = {
        str(g.get(CONF_GROUP_NAME, "")).strip().lower()
        for g in options.get(CONF_GROUPS) or []
    }
    keys: set[tuple[str, str]] = set()
    for dose in options.get(CONF_DOSES) or []:
        ident = dose_ident(dose)
        if dose.get(CONF_SCHEDULE_TYPE) == SCHEDULE_PRN:
            if as_needed:
                keys.add(("button", ident))
            continue
        parts = split_medications(str(dose.get(CONF_MEDS, "")))
        grouped = bool(parts) and all(p.lower() in groups for p in parts)
        if mode == VOICE_ALL or (mode == VOICE_GROUPS and grouped):
            keys.add(("switch", ident))
    return keys


def _key(entry_id: str, entity: er.RegistryEntry) -> tuple[str, str] | None:
    """Which dose's switch or Log button this is, if it is one."""
    rest = str(entity.unique_id).removeprefix(f"{entry_id}_")
    if entity.domain == "button" and rest.startswith(_LOG):
        return ("button", rest.removeprefix(_LOG))
    if entity.domain == "switch":
        return ("switch", rest)
    return None


@callback
def apply_voice_exposure(hass: HomeAssistant, entry: ConfigEntry) -> None:
    if DATA_EXPOSED_ENTITIES not in hass.data:
        return  # Home Assistant's own core integration is not up (tests only)
    allowed = exposed_keys(dict(entry.options))
    registry = er.async_get(hass)
    for entity in er.async_entries_for_config_entry(registry, entry.entry_id):
        key = _key(entry.entry_id, entity)
        expose = key is not None and (
            key in allowed or (key[0], _LEG.sub("", key[1])) in allowed
        )
        ours = entity.options.get(DOMAIN) or {}
        if ours.get(_APPLIED) is expose:
            continue
        for assistant in KNOWN_ASSISTANTS:
            async_expose_entity(hass, assistant, entity.entity_id, expose)
        registry.async_update_entity_options(
            entity.entity_id, DOMAIN, {**ours, _APPLIED: expose}
        )
