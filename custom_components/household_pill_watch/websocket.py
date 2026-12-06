"""Websocket API behind the Pill Watch panel.

Every command except `patients` takes an entry_id and is allowed only for a
user who may manage that patient (see access.py): their own patient, pets they
care for, or anyone for admins. Writes validate with edit_logic / settings,
save to the patient's config entry options, and the patient reloads.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_platform
from homeassistant.helpers import entity_registry as er
from homeassistant.util import slugify
from homeassistant.util import dt as dt_util

from .access import can_manage, manageable_entry_ids
from .const import (
    CONF_AMOUNTS,
    CONF_ASK_UNITS,
    CONF_AUTO_MARK,
    CONF_DOSE_CREATED,
    CONF_DOSE_ID,
    CONF_DOSE_UNITS,
    CONF_DOSES,
    CONF_GROUP_MEDS,
    CONF_GROUP_NAME,
    CONF_GROUPS,
    CONF_MED_NAME,
    CONF_MED_STOPPED,
    CONF_MEDICATIONS,
    CONF_MEDS,
    CONF_NAG_INTERVAL,
    CONF_NAG_MINUTES,
    CONF_PATIENT,
    CONF_PATIENT_TYPE,
    CONF_PERSON,
    CONF_SCHEDULE_TYPE,
    CONF_SUPPLIES,
    CONF_SUPPLY_COST,
    CONF_SUPPLY_MED,
    CONF_SUPPLY_REFILLS,
    DEFAULT_NAG_INTERVAL,
    DEFAULT_NAG_MINUTES,
    DOMAIN,
    SCHEDULE_PRN,
    SCHEDULE_RELATIVE,
    split_medications,
)
from .edit_logic import (
    dose_errors,
    dose_from_input,
    dose_ident,
    dose_key_exists,
    group_record,
    keep_unsent,
    known_medications,
    medication_names,
    medication_record,
    new_dose_id,
    rename_medication,
    set_as_needed,
    supply_record,
    without_medication,
)
from .entity_cleanup import (
    rekey_supply_entities,
)
from .settings import (
    ADMIN_SETTINGS,
    apply_settings,
    apply_setup,
    current_settings,
    current_setup,
)
from .validation import (
    DOSE_SCHEMA,
    GROUP_SCHEMA,
    LOOKUP,
    MAX_COUNT,
    MAX_DOSES,
    MAX_GROUPS,
    MAX_MEDICATIONS,
    MAX_SUPPLIES,
    MEDICATION_SCHEMA,
    SUPPLY_SCHEMA,
    number,
    problem,
)

ERR_DUPLICATE = "duplicate"
ERR_NO_LOCATION = "no_location"
ERR_IN_USE = "in_use"
_ENTRY = {vol.Required("entry_id"): str}

# Reminder timing a manager may change. Time format and the daily reset are
# setup (administrators only): a misplaced reset can wipe a day's marks.
REMINDER_SCHEMA = vol.Schema(
    {
        vol.Optional(CONF_NAG_MINUTES): vol.All(vol.Coerce(int), vol.Range(5, 720)),
        vol.Optional(CONF_NAG_INTERVAL): vol.All(vol.Coerce(int), vol.Range(5, 120)),
    },
    extra=vol.PREVENT_EXTRA,
)


@callback
def async_register(hass: HomeAssistant) -> None:
    for handler in (
        ws_patients,
        ws_patient,
        ws_dose_save,
        ws_dose_remove,
        ws_supply_save,
        ws_supply_remove,
        ws_supply_refill,
        ws_medication_save,
        ws_medication_remove,
        ws_alerts_save,
        ws_setup_save,
        ws_update_settings,
        ws_place_add,
        ws_place_remove,
        ws_group_save,
        ws_group_remove,
    ):
        websocket_api.async_register_command(hass, handler)


# --- helpers ------------------------------------------------------------------------


def _entry_for(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> ConfigEntry | None:
    """The patient's entry if this user may manage it; sends the error if not."""
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    if entry is None or entry.domain != DOMAIN:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "No such patient")
        return None
    if not can_manage(hass, connection.user, entry.entry_id):
        connection.send_error(
            msg["id"], websocket_api.ERR_UNAUTHORIZED, "You can't manage this patient"
        )
        return None
    return entry


def _save(hass: HomeAssistant, entry: ConfigEntry, options: dict[str, Any]) -> None:
    hass.config_entries.async_update_entry(entry, options=options)


def _summary(entry: ConfigEntry) -> dict[str, Any]:
    o = entry.options
    return {
        "entry_id": entry.entry_id,
        "patient": entry.data.get(CONF_PATIENT, entry.title),
        "patient_type": o.get(CONF_PATIENT_TYPE, "person"),
        "person": o.get(CONF_PERSON),
    }


# Entity roles by unique_id suffix (unique ids are "<entry_id>_<suffix>").
_ROLES = {
    "alerts": ("sensor", "_alerts"),
    "local_time": ("sensor", "_local_time"),
    "time_zone": ("sensor", "_time_zone"),
    "skip_next": ("switch", "_skip_next"),
    "alert_to": ("select", "_alert_to"),
    "whereabouts": ("select", "_whereabouts"),
    "remind_me_here": ("button", "_remind_me_here"),
}


def _entities(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    """This patient's entity ids by role, plus dose switches, skip and refill
    buttons and supply numbers, so the panel can show live state."""
    roles: dict[str, Any] = {role: None for role in _ROLES}
    dose_switches, supplies = [], {}
    by_rest: dict[str, str] = {}
    pauses: dict[str, str] = {}
    # An as-needed dose is logged with a button, not marked with its switch;
    # these are its button and counters, by the dose's slug.
    logging: dict[str, dict[str, str]] = {}
    as_needed_roles = {
        ("button", "logdose_"): "log",
        ("sensor", "lasttaken_"): "last_taken",
        ("sensor", "dosestoday_"): "doses_today",
        ("binary_sensor", "doseguard_"): "guard",
    }
    eid = entry.entry_id
    for e in er.async_entries_for_config_entry(er.async_get(hass), eid):
        uid = str(e.unique_id)
        for role, (domain, suffix) in _ROLES.items():
            if e.domain == domain and uid == f"{eid}{suffix}":
                roles[role] = e.entity_id
        rest = uid.removeprefix(f"{eid}_")
        for (domain, prefix), role in as_needed_roles.items():
            if e.domain == domain and rest.startswith(prefix):
                logging.setdefault(rest.removeprefix(prefix), {})[role] = e.entity_id
        if e.domain == "switch" and rest.startswith("pause_"):
            pauses[rest.removeprefix("pause_")] = e.entity_id
        elif e.domain == "switch" and not rest.startswith("skip_next"):
            dose_switches.append(e.entity_id)
            by_rest[rest] = e.entity_id
        elif e.domain == "number" and rest.startswith("supply_"):
            supplies[rest.removeprefix("supply_")] = e.entity_id
    roles.update(
        {
            "dose_switches": sorted(dose_switches),
            # dose id -> its switch (a chain's first occurrence is "<id>_r0")
            "by_dose": by_rest,
            # as-needed dose switch -> its log button and counters
            "as_needed": {
                by_rest[rest]: roles
                for rest, roles in logging.items()
                if rest in by_rest and "log" in roles
            },
            # dose switch -> its pause switch (only with the pause feature on)
            "pause_switches": {
                by_rest[rest]: pause
                for rest, pause in pauses.items()
                if rest in by_rest
            },
            "supplies": supplies,
        }
    )
    return roles


def _supply_entity(hass: HomeAssistant, entry: ConfigEntry, med: str):
    """The live supply counter of one medication, or None while it is not loaded."""
    entity_id = er.async_get(hass).async_get_entity_id(
        "number", DOMAIN, f"{entry.entry_id}_supply_{slugify(med)}"
    )
    for platform in entity_platform.async_get_platforms(hass, DOMAIN):
        if (
            platform.domain == "number"
            and platform.config_entry is not None
            and (platform.config_entry.entry_id == entry.entry_id)
        ):
            # An unloaded platform of an earlier reload can still be listed,
            # empty: keep looking.
            if (entity := platform.entities.get(entity_id)) is not None:
                return entity
    return None


def _admin_only_setting(connection, msg) -> bool:
    """Who the caretakers are decides who may manage this person or pet and
    who is reminded, so only an administrator changes it. Sends the error and
    returns True when someone else tries."""
    if connection.user.is_admin or not ADMIN_SETTINGS & set(msg["settings"]):
        return False
    connection.send_error(
        msg["id"],
        websocket_api.ERR_UNAUTHORIZED,
        "Only an administrator can change the caretakers",
    )
    return True


def _invalid(connection, msg, message: str) -> None:
    connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, message)


def _checked(connection, msg, schema: vol.Schema, value: dict) -> dict | None:
    """The value as the schema allows it; sends the error and returns None when
    it does not. Called after the permission check, so someone who may not
    manage this person learns nothing about what would have been valid."""
    try:
        return schema(value)
    except vol.Invalid as err:
        _invalid(connection, msg, problem(err))
        return None


def _full(connection, msg, items: list, limit: int, what: str) -> bool:
    """Refuse one more of something a person already has the most of."""
    if len(items) < limit:
        return False
    _invalid(connection, msg, f"There are already {limit} {what}, the most allowed")
    return True


# --- read ---------------------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/patients"})
@callback
def ws_patients(hass, connection, msg) -> None:
    """The patients this user may manage."""
    ids = manageable_entry_ids(hass, connection.user)
    connection.send_result(
        msg["id"],
        [
            {**_summary(e), "entities": _entities(hass, e)}
            for e in hass.config_entries.async_entries(DOMAIN)
            if e.entry_id in ids
        ],
    )


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/patient", **_ENTRY})
@callback
def ws_patient(hass, connection, msg) -> None:
    """Everything about one patient, for the panel's tabs."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    o = entry.options
    connection.send_result(
        msg["id"],
        {
            **_summary(entry),
            "doses": list(o.get(CONF_DOSES) or []),
            "supplies": list(o.get(CONF_SUPPLIES) or []),
            "medications": list(o.get(CONF_MEDICATIONS) or []),
            "groups": list(o.get(CONF_GROUPS) or []),
            "reminder": {
                CONF_NAG_MINUTES: o.get(CONF_NAG_MINUTES, DEFAULT_NAG_MINUTES),
                CONF_NAG_INTERVAL: o.get(CONF_NAG_INTERVAL, DEFAULT_NAG_INTERVAL),
            },
            "settings": current_settings(dict(o)),
            "setup": current_setup(dict(o)),
            "notify_services": sorted(hass.services.async_services().get("notify", {})),
            "entities": _entities(hass, entry),
        },
    )


# --- doses --------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/dose/save",
        **_ENTRY,
        vol.Optional("index"): int,
        vol.Required("dose"): dict,
    }
)
@callback
def ws_dose_save(hass, connection, msg) -> None:
    """Add a dose, or replace the one at `index`."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    if (raw := _checked(connection, msg, DOSE_SCHEMA, msg["dose"])) is None:
        return
    errors = dose_errors(raw)
    if errors:
        _invalid(connection, msg, ", ".join(f"{k}: {v}" for k, v in errors.items()))
        return
    try:
        dose = dose_from_input(raw, dt_util.now().date())
    except (KeyError, TypeError, ValueError) as err:
        _invalid(connection, msg, f"dose: {err}")
        return
    doses = list(entry.options.get(CONF_DOSES) or [])
    index = msg.get("index")
    if index is not None and not 0 <= index < len(doses):
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "No such dose")
        return
    if dose_key_exists(doses, dose, skip_index=index):
        connection.send_error(
            msg["id"], ERR_DUPLICATE, "A dose with this time and medications exists"
        )
        return
    if index is None:
        if _full(connection, msg, doses, MAX_DOSES, "doses"):
            return
        dose[CONF_DOSE_ID] = new_dose_id(doses, dose)
        dose[CONF_DOSE_CREATED] = dt_util.utcnow().isoformat()
        doses.append(dose)
    else:
        old = doses[index]
        dose[CONF_DOSE_ID] = dose_ident(old)  # the same dose, whatever changed
        if old.get(CONF_DOSE_CREATED):
            dose[CONF_DOSE_CREATED] = old[CONF_DOSE_CREATED]
        keep_unsent(dose, raw, old, (CONF_DOSE_UNITS, CONF_ASK_UNITS, CONF_AMOUNTS))
        if dose.get(CONF_SCHEDULE_TYPE) == SCHEDULE_RELATIVE:
            dose[CONF_ASK_UNITS] = False  # a chain's legs share one amount
        if dose.get(CONF_SCHEDULE_TYPE) not in (SCHEDULE_PRN, SCHEDULE_RELATIVE):
            keep_unsent(dose, raw, old, (CONF_AUTO_MARK,))
        if dose.get(CONF_AUTO_MARK):
            dose[CONF_ASK_UNITS] = False  # nobody is asked: it marks itself
        doses[index] = dose
    _save(hass, entry, {**entry.options, CONF_DOSES: doses})
    connection.send_result(msg["id"], {"doses": doses})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/dose/remove",
        **_ENTRY,
        vol.Required("index"): int,
    }
)
@callback
def ws_dose_remove(hass, connection, msg) -> None:
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    doses = list(entry.options.get(CONF_DOSES) or [])
    if not 0 <= msg["index"] < len(doses):
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "No such dose")
        return
    doses.pop(msg["index"])
    _save(hass, entry, {**entry.options, CONF_DOSES: doses})
    connection.send_result(msg["id"], {"doses": doses})


# --- supplies -----------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/supply/save",
        **_ENTRY,
        vol.Required("supply"): dict,
    }
)
@callback
def ws_supply_save(hass, connection, msg) -> None:
    """Add or replace the supply for one medication (it must be in a dose)."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    if (raw := _checked(connection, msg, SUPPLY_SCHEMA, msg["supply"])) is None:
        return
    med = raw[CONF_SUPPLY_MED]
    # A supply belongs to a medication on the list; doses use it up. It does
    # not need a dose yet, but the name has to be one this person has.
    if med.lower() not in known_medications(entry.options):
        _invalid(connection, msg, "supply_med: add this medication to the list first")
        return
    try:
        record = supply_record(med, raw)
    except (KeyError, TypeError, ValueError) as err:
        _invalid(connection, msg, f"supply: missing or invalid {err}")
        return
    saved = list(entry.options.get(CONF_SUPPLIES) or [])
    old = next((s for s in saved if s.get(CONF_SUPPLY_MED) == med), None)
    keep_unsent(record, raw, old, (CONF_SUPPLY_COST, CONF_SUPPLY_REFILLS))
    supplies = [s for s in saved if s.get(CONF_SUPPLY_MED) != med]
    if old is None and _full(connection, msg, supplies, MAX_SUPPLIES, "supplies"):
        return
    supplies.append(record)
    _save(hass, entry, {**entry.options, CONF_SUPPLIES: supplies})
    connection.send_result(msg["id"], {"supplies": supplies})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/supply/refill",
        **_ENTRY,
        vol.Required("med"): LOOKUP,
        vol.Optional("amount"): number(0, MAX_COUNT),
    }
)
@callback
def ws_supply_refill(hass, connection, msg) -> None:
    """Refill a supply with the amount that actually came (or, with none
    given, a full supply). Whether that adds to what is left or replaces the
    count is the supply's own setting."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    med = msg["med"].strip()
    if not any(
        s.get(CONF_SUPPLY_MED) == med for s in entry.options.get(CONF_SUPPLIES) or []
    ):
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, "No supply is tracked for that"
        )
        return
    amount = msg.get("amount")
    if amount is not None and not amount > 0:
        _invalid(connection, msg, "amount: must be more than 0")
        return
    supply = _supply_entity(hass, entry, med)
    if supply is None:
        # Between a save and the reload that follows it. Saying so beats
        # confirming a refill that nothing received.
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, "Not ready yet. Try again."
        )
        return
    connection.send_result(msg["id"], {"count": supply.refill(amount)})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/supply/remove",
        **_ENTRY,
        vol.Required("med"): LOOKUP,
    }
)
@callback
def ws_supply_remove(hass, connection, msg) -> None:
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    keep = [
        s
        for s in entry.options.get(CONF_SUPPLIES) or []
        if s.get(CONF_SUPPLY_MED) != msg["med"]
    ]
    _save(hass, entry, {**entry.options, CONF_SUPPLIES: keep})
    connection.send_result(msg["id"], {"supplies": keep})


# --- medication details ----------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/medication/save",
        **_ENTRY,
        vol.Required("medication"): dict,
        # The name it had, when the save also renames it.
        vol.Optional("rename_from"): LOOKUP,
    }
)
@callback
def ws_medication_save(hass, connection, msg) -> None:
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    raw = _checked(connection, msg, MEDICATION_SCHEMA, msg["medication"])
    if raw is None:
        return
    name = raw[CONF_MED_NAME]
    base = dict(entry.options)
    old_name = str(msg.get("rename_from") or "").strip()
    if old_name and old_name != name:
        # A rename carries the supply, groups and doses along, and keeps their
        # entities: the count and today's marks are not lost.
        taken = medication_names(base) - {old_name.lower()}
        if name.lower() in taken:
            connection.send_error(
                msg["id"], ERR_DUPLICATE, f"{name} is already on the list"
            )
            return
        try:
            base = rename_medication(base, old_name, name)
        except ValueError as err:
            _invalid(connection, msg, str(err))
            return
        rekey_supply_entities(hass, entry, old_name, name)
    record = medication_record(name, raw)
    saved = list(base.get(CONF_MEDICATIONS) or [])
    if not any(m.get(CONF_MED_NAME) == name for m in saved):
        # A new name. Doses list medications in one string, so a name cannot
        # hold what separates them.
        if split_medications(name) != [name]:
            _invalid(connection, msg, "med_name: cannot contain a comma, & or +")
            return
        if _full(connection, msg, saved, MAX_MEDICATIONS, "medications"):
            return
    index = next(
        (i for i, m in enumerate(saved) if m.get(CONF_MED_NAME) == name), len(saved)
    )
    meds = [m for m in saved if m.get(CONF_MED_NAME) != name]
    meds.insert(index, record)  # an edit keeps its place in the list
    options = {**base, CONF_MEDICATIONS: meds}
    # "Take as needed" is set on the medication. Left out, it stays as it is.
    setting = raw.get("as_needed")
    if setting is not None:
        try:
            doses, was, now = set_as_needed(
                list(base.get(CONF_DOSES) or []),
                name,
                setting,
                dt_util.now().date(),
            )
        except (KeyError, TypeError, ValueError) as err:
            _invalid(connection, msg, f"as_needed: {err}")
            return
        if was is None and now is not None:
            now[CONF_DOSE_CREATED] = dt_util.utcnow().isoformat()
        options[CONF_DOSES] = doses
    _save(hass, entry, options)
    connection.send_result(msg["id"], {"medications": meds})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/medication/remove",
        **_ENTRY,
        vol.Required("name"): LOOKUP,
        vol.Optional("keep_details", default=False): bool,
    }
)
@callback
def ws_medication_remove(hass, connection, msg) -> None:
    """Stop or delete a medication everywhere: it is taken out of every dose
    (a dose that held nothing else goes), its supply is no longer tracked, and
    its details are deleted, or kept and marked stopped with keep_details."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    name = msg["name"]
    o = entry.options
    doses, _replaced = without_medication(list(o.get(CONF_DOSES) or []), name)
    # It leaves its groups too; a group left empty goes, from its doses as well.
    groups = []
    for group in o.get(CONF_GROUPS) or []:
        members = [m for m in group.get(CONF_GROUP_MEDS) or [] if m != name]
        if members:
            amounts = {
                k: v for k, v in (group.get(CONF_AMOUNTS) or {}).items() if k != name
            }
            kept = {**group, CONF_GROUP_MEDS: members}
            kept.pop(CONF_AMOUNTS, None)
            if amounts:
                kept[CONF_AMOUNTS] = amounts
            groups.append(kept)
        else:
            doses, _emptied = without_medication(doses, group.get(CONF_GROUP_NAME))
    supplies = [s for s in o.get(CONF_SUPPLIES) or [] if s.get(CONF_SUPPLY_MED) != name]
    details = list(o.get(CONF_MEDICATIONS) or [])
    meds = [m for m in details if m.get(CONF_MED_NAME) != name]
    if msg["keep_details"]:
        old = next((m for m in details if m.get(CONF_MED_NAME) == name), {})
        record = medication_record(name, old)
        record[CONF_MED_STOPPED] = dt_util.now().date().isoformat()
        meds.append(record)
    _save(
        hass,
        entry,
        {
            **o,
            CONF_DOSES: doses,
            CONF_SUPPLIES: supplies,
            CONF_MEDICATIONS: meds,
            CONF_GROUPS: groups,
        },
    )
    connection.send_result(
        msg["id"],
        {
            "doses": doses,
            "supplies": supplies,
            "medications": meds,
            "groups": groups,
        },
    )


# --- reminder and alert settings ---------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/alerts/save",
        **_ENTRY,
        vol.Required("settings"): dict,
        vol.Required("reminder"): dict,
    }
)
@callback
def ws_alerts_save(hass, connection, msg) -> None:
    """The Alerts tab in one save: delivery, places, travel and watch together
    with the reminder timing. Nothing is saved unless all of it is valid."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    if _admin_only_setting(connection, msg):
        return
    try:
        options = apply_settings(dict(entry.options), msg["settings"])
        options.update(REMINDER_SCHEMA(msg["reminder"]))
    except vol.Invalid as err:
        _invalid(connection, msg, str(err))
        return
    _save(hass, entry, options)
    connection.send_result(msg["id"], current_settings(options))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/setup/save",
        **_ENTRY,
        vol.Required("setup"): dict,
    }
)
@callback
def ws_setup_save(hass, connection, msg) -> None:
    """Type, notify target, optional features, time format and daily reset.
    Administrators only: these add or remove entities and move the day's reset."""
    if not connection.user.is_admin:
        connection.send_error(
            msg["id"], websocket_api.ERR_UNAUTHORIZED, "Only an administrator can"
        )
        return
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    old = dict(entry.options)
    try:
        options = apply_setup(old, msg["setup"])
    except vol.Invalid as err:
        _invalid(connection, msg, str(err))
        return
    _save(hass, entry, options)
    connection.send_result(msg["id"], current_setup(options))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/settings/update",
        **_ENTRY,
        vol.Required("settings"): dict,
    }
)
@callback
def ws_update_settings(hass, connection, msg) -> None:
    """Alerts (delivery, zones, critical, travel, watch) and, for an
    administrator, who the caretakers are."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    if _admin_only_setting(connection, msg):
        return
    try:
        options = apply_settings(dict(entry.options), msg["settings"])
    except vol.Invalid as err:
        _invalid(connection, msg, str(err))
        return
    _save(hass, entry, options)
    connection.send_result(msg["id"], current_settings(options))


# --- temporary alert places ("Remind me here") -------------------------------------------


def _alerts_for(hass: HomeAssistant, entry: ConfigEntry):
    from .alerts import DATA_ALERTS

    return hass.data.get(DATA_ALERTS, {}).get(entry.entry_id)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/place/add", **_ENTRY}
)
@callback
def ws_place_add(hass, connection, msg) -> None:
    """Save the phone's current position as a temporary alert place."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    alerts = _alerts_for(hass, entry)
    place = alerts.add_place_here() if alerts is not None else None
    if place is None:
        connection.send_error(
            msg["id"],
            ERR_NO_LOCATION,
            "The phone has not reported a location, so this spot was not saved",
        )
        return
    connection.send_result(msg["id"], {"place": place, "places": alerts.places})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/place/remove",
        **_ENTRY,
        vol.Required("index"): int,
    }
)
@callback
def ws_place_remove(hass, connection, msg) -> None:
    """Forget one temporary alert place."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    alerts = _alerts_for(hass, entry)
    if alerts is None or not alerts.remove_place(msg["index"]):
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "No such place")
        return
    connection.send_result(msg["id"], {"places": alerts.places})


# --- medication groups -------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/group/save",
        **_ENTRY,
        vol.Required("group"): dict,
    }
)
@callback
def ws_group_save(hass, connection, msg) -> None:
    """Add a group, or change what is in it (by name). Doses that use the
    group keep their entities and history: they refer to it by name."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    o = entry.options
    groups = list(o.get(CONF_GROUPS) or [])
    names = [str(m.get(CONF_MED_NAME, "")) for m in o.get(CONF_MEDICATIONS) or []]
    if (raw := _checked(connection, msg, GROUP_SCHEMA, msg["group"])) is None:
        return
    try:
        record = group_record(raw, groups, names)
    except (AttributeError, TypeError, ValueError) as err:
        _invalid(connection, msg, str(err))
        return
    name = record[CONF_GROUP_NAME].lower()
    kept = [g for g in groups if str(g.get(CONF_GROUP_NAME, "")).lower() != name]
    index = next(
        (
            i
            for i, g in enumerate(groups)
            if str(g.get(CONF_GROUP_NAME, "")).lower() == name
        ),
        len(kept),
    )
    if len(kept) == len(groups) and _full(
        connection, msg, groups, MAX_GROUPS, "groups"
    ):
        return
    kept.insert(index, record)
    _save(hass, entry, {**o, CONF_GROUPS: kept})
    connection.send_result(msg["id"], {"groups": kept})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/group/remove",
        **_ENTRY,
        vol.Required("name"): LOOKUP,
    }
)
@callback
def ws_group_remove(hass, connection, msg) -> None:
    """Delete a group that no dose uses."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    o = entry.options
    name = msg["name"].strip().lower()
    using = [
        d
        for d in o.get(CONF_DOSES) or []
        if name in {m.lower() for m in split_medications(str(d.get(CONF_MEDS, "")))}
    ]
    if using:
        count = len(using)
        connection.send_error(
            msg["id"],
            ERR_IN_USE,
            f"{count} dose{'' if count == 1 else 's'} still use this group. "
            "Take it out of them on Schedule first.",
        )
        return
    groups = [
        g
        for g in o.get(CONF_GROUPS) or []
        if str(g.get(CONF_GROUP_NAME, "")).lower() != name
    ]
    _save(hass, entry, {**o, CONF_GROUPS: groups})
    connection.send_result(msg["id"], {"groups": groups})
