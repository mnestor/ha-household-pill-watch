"""What voice assistants may see of a person or pet.

Home Assistant exposes every new switch to Assist, Alexa and Google by default,
which would let "turn on all switches" mark a dose taken. So nothing of a
person is exposed unless an administrator turns on "Let voice assistants mark
doses" in Setup, and then only their dose switches are (a dose that holds a
group is one switch).

Each entity is set once, and again only when the answer changes: a choice made
afterwards on Home Assistant's own Expose page is left alone.

Not covered, because each keeps its own list of what it shares: the HomeKit
Bridge, and Alexa or Google Assistant set up by hand in YAML instead of
through Home Assistant Cloud.
"""

from __future__ import annotations

from homeassistant.components.homeassistant.exposed_entities import (
    DATA_EXPOSED_ENTITIES,
    KNOWN_ASSISTANTS,
    async_expose_entity,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from .const import CONF_VOICE, DEFAULT_VOICE, DOMAIN

_APPLIED = "voice"  # in the entity's own options: what was last set here


def _is_dose_switch(entry_id: str, entity: er.RegistryEntry) -> bool:
    rest = str(entity.unique_id).removeprefix(f"{entry_id}_")
    return entity.domain == "switch" and not rest.startswith(("pause_", "skip_next"))


@callback
def apply_voice_exposure(hass: HomeAssistant, entry: ConfigEntry) -> None:
    if DATA_EXPOSED_ENTITIES not in hass.data:
        return  # Home Assistant's own core integration is not up (tests only)
    allowed = bool(entry.options.get(CONF_VOICE, DEFAULT_VOICE))
    registry = er.async_get(hass)
    for entity in er.async_entries_for_config_entry(registry, entry.entry_id):
        expose = allowed and _is_dose_switch(entry.entry_id, entity)
        ours = entity.options.get(DOMAIN) or {}
        if ours.get(_APPLIED) is expose:
            continue
        for assistant in KNOWN_ASSISTANTS:
            async_expose_entity(hass, assistant, entity.entity_id, expose)
        registry.async_update_entity_options(
            entity.entity_id, DOMAIN, {**ours, _APPLIED: expose}
        )
