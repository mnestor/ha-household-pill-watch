"""Shared validation for doses, supplies and medication details.

Builds and rewrites the records the panel's websocket API saves: doses,
supplies, medications and groups.
"""

from __future__ import annotations

import re
from datetime import date
from typing import Any

from homeassistant.util import slugify

from .const import (
    CONF_DOSE_CREATED,
    CONF_DOSE_ID,
    expand_medications,
    TIME_PATTERN,
    CONF_SUPPLIES,
    CONF_MEDICATIONS,
    CONF_GROUPS,
    CONF_DOSES,
    CONF_AMOUNTS,
    CONF_GROUP_MEDS,
    CONF_GROUP_NAME,
    CONF_ANCHOR_DATE,
    CONF_ASK_UNITS,
    CONF_AUTO_MARK,
    CONF_CYCLE_OFF,
    CONF_CYCLE_ON,
    CONF_DAYS,
    CONF_DOSE_UNITS,
    CONF_END_DATE,
    CONF_INTERVAL_DAYS,
    CONF_MAX_PER_DAY,
    CONF_MED_BRAND,
    CONF_MED_DOSAGE,
    CONF_MED_PRESCRIBER,
    CONF_MED_STOPPED,
    CONF_MED_FULL_NAME,
    CONF_MED_NAME,
    CONF_MED_PRESCRIBED_FOR,
    CONF_MED_STRENGTH,
    CONF_MEDS,
    CONF_MIN_INTERVAL_HOURS,
    CONF_MONTH_DAYS,
    CONF_RELATIVE_COUNT,
    CONF_RELATIVE_OFFSET_HOURS,
    CONF_SCHEDULE_TYPE,
    CONF_SUPPLY_COST,
    CONF_SUPPLY_MED,
    CONF_SUPPLY_PER_DOSE,
    CONF_SUPPLY_REFILL_ADD,
    CONF_SUPPLY_REFILL_TO,
    CONF_SUPPLY_REFILLS,
    CONF_SUPPLY_THRESHOLD,
    CONF_SUPPLY_UNIT,
    CONF_SUPPLY_UNITS,
    CONF_TIME,
    DEFAULT_CYCLE_OFF,
    DEFAULT_CYCLE_ON,
    DEFAULT_DAYS,
    DEFAULT_INTERVAL_DAYS,
    DEFAULT_MAX_PER_DAY,
    DEFAULT_MIN_INTERVAL_HOURS,
    DEFAULT_MONTH_DAYS,
    DEFAULT_RELATIVE_COUNT,
    DEFAULT_RELATIVE_OFFSET_HOURS,
    DEFAULT_SCHEDULE_TYPE,
    SCHEDULE_CYCLE,
    SCHEDULE_INTERVAL,
    SCHEDULE_MONTHLY,
    SCHEDULE_PRN,
    SCHEDULE_RELATIVE,
    split_medications,
)

_TIME = re.compile(TIME_PATTERN)


def dose_from_input(user_input: dict[str, Any], today: date) -> dict[str, Any]:
    """A dose record from form input. Fields for other schedule types are
    ignored; interval and cycle doses start today when no start date is given."""
    stype = user_input.get(CONF_SCHEDULE_TYPE, DEFAULT_SCHEDULE_TYPE)
    dose: dict[str, Any] = {
        CONF_TIME: str(user_input[CONF_TIME])[:5],
        CONF_MEDS: user_input[CONF_MEDS],
        CONF_SCHEDULE_TYPE: stype,
        CONF_DOSE_UNITS: float(user_input.get(CONF_DOSE_UNITS, 0) or 0),
        CONF_ASK_UNITS: bool(user_input.get(CONF_ASK_UNITS, False)),
    }
    if stype == SCHEDULE_INTERVAL:
        dose[CONF_INTERVAL_DAYS] = int(
            user_input.get(CONF_INTERVAL_DAYS, DEFAULT_INTERVAL_DAYS)
        )
        dose[CONF_DAYS] = list(DEFAULT_DAYS)
    elif stype == SCHEDULE_CYCLE:
        dose[CONF_CYCLE_ON] = int(user_input.get(CONF_CYCLE_ON, DEFAULT_CYCLE_ON))
        dose[CONF_CYCLE_OFF] = int(user_input.get(CONF_CYCLE_OFF, DEFAULT_CYCLE_OFF))
        dose[CONF_DAYS] = list(DEFAULT_DAYS)
    elif stype == SCHEDULE_MONTHLY:
        dose[CONF_MONTH_DAYS] = [
            int(d) for d in (user_input.get(CONF_MONTH_DAYS) or DEFAULT_MONTH_DAYS)
        ]
        dose[CONF_DAYS] = list(DEFAULT_DAYS)
    elif stype == SCHEDULE_RELATIVE:
        # N doses a day, the first at the chosen time, each later one timed from
        # when the previous was taken. Legs share the chain's amount.
        dose[CONF_RELATIVE_COUNT] = int(
            user_input.get(CONF_RELATIVE_COUNT, DEFAULT_RELATIVE_COUNT)
        )
        dose[CONF_RELATIVE_OFFSET_HOURS] = float(
            user_input.get(CONF_RELATIVE_OFFSET_HOURS, DEFAULT_RELATIVE_OFFSET_HOURS)
        )
        dose[CONF_DAYS] = user_input.get(CONF_DAYS) or list(DEFAULT_DAYS)
        dose[CONF_ASK_UNITS] = False
    elif stype == SCHEDULE_PRN:
        # As needed: no schedule; the over-dose guard applies.
        dose[CONF_DAYS] = list(DEFAULT_DAYS)
        dose[CONF_MIN_INTERVAL_HOURS] = float(
            user_input.get(CONF_MIN_INTERVAL_HOURS, DEFAULT_MIN_INTERVAL_HOURS)
        )
        dose[CONF_MAX_PER_DAY] = int(
            user_input.get(CONF_MAX_PER_DAY, DEFAULT_MAX_PER_DAY)
        )
    else:
        dose[CONF_DAYS] = user_input.get(CONF_DAYS) or list(DEFAULT_DAYS)
    if stype in (SCHEDULE_INTERVAL, SCHEDULE_CYCLE):
        dose[CONF_ANCHOR_DATE] = str(
            user_input.get(CONF_ANCHOR_DATE) or today.isoformat()
        )[:10]
    elif stype != SCHEDULE_PRN:
        anchor = user_input.get(CONF_ANCHOR_DATE)
        if anchor:
            dose[CONF_ANCHOR_DATE] = str(anchor)[:10]
    if stype not in (SCHEDULE_PRN, SCHEDULE_RELATIVE) and user_input.get(
        CONF_AUTO_MARK
    ):
        # Marks itself at its time, with no reminder. Nobody is there to say
        # how much was taken, so it uses the stated amount. Not for a dose with
        # no time (as needed) or one timed from when the last was really taken.
        dose[CONF_AUTO_MARK] = True
        dose[CONF_ASK_UNITS] = False
    if stype != SCHEDULE_PRN:
        end = user_input.get(CONF_END_DATE)
        if end:
            dose[CONF_END_DATE] = str(end)[:10]
    if CONF_AMOUNTS in user_input:
        listed = {m.lower() for m in split_medications(str(dose[CONF_MEDS]))}
        amounts = _amounts(user_input.get(CONF_AMOUNTS), listed)
        if amounts:
            dose[CONF_AMOUNTS] = amounts
    return dose


def _amounts(raw: Any, allowed: set[str]) -> dict[str, float]:
    """{medication: amount} for the allowed medications, positive amounts only."""
    out: dict[str, float] = {}
    for name, value in (raw or {}).items():
        name = str(name).strip()
        if name.lower() not in allowed:
            continue
        number = float(value)
        if 0 < number <= 999:
            out[name] = number
    return out


def group_record(
    raw: dict[str, Any], groups: list[dict[str, Any]], medications: list[str]
) -> dict[str, Any]:
    """A medication group from form input: a name and the medications in it,
    each with how many are used. Raises ValueError saying what is wrong."""
    name = str(raw.get(CONF_GROUP_NAME, "") or "").strip()
    if not name:
        raise ValueError("name: required")
    if split_medications(name) != [name]:
        raise ValueError("name: cannot contain a comma, & or +")
    meds: list[str] = []
    for med in raw.get(CONF_GROUP_MEDS) or []:
        med = str(med).strip()
        if med and med.lower() not in {m.lower() for m in meds}:
            meds.append(med)
    if not meds:
        raise ValueError("meds: choose at least one medication")
    others = [
        g for g in groups if str(g.get(CONF_GROUP_NAME, "")).lower() != name.lower()
    ]
    other_names = {str(g.get(CONF_GROUP_NAME, "")).lower() for g in others}
    taken = {m.lower() for m in medications} | {
        str(m).lower() for g in others for m in g.get(CONF_GROUP_MEDS) or []
    }
    if name.lower() in taken or name.lower() in {m.lower() for m in meds}:
        raise ValueError("name: that is already the name of a medication")
    if any(m.lower() in other_names for m in meds):
        raise ValueError("meds: a group cannot contain another group")
    record: dict[str, Any] = {CONF_GROUP_NAME: name, CONF_GROUP_MEDS: meds}
    amounts = _amounts(raw.get(CONF_AMOUNTS), {m.lower() for m in meds})
    if amounts:
        record[CONF_AMOUNTS] = amounts
    return record


def keep_unsent(
    record: dict[str, Any],
    user_input: dict[str, Any],
    old: dict[str, Any] | None,
    keys: tuple[str, ...],
) -> dict[str, Any]:
    """On an edit, a field the form did not send keeps its saved value instead
    of falling back to the default (a shorter form must not wipe settings)."""
    if old is None:
        return record
    for key in keys:
        if key not in user_input and key in old:
            record[key] = old[key]
    return record


def end_before_start(user_input: dict[str, Any]) -> bool:
    """True if an end date is set and falls before the start date."""
    anchor = user_input.get(CONF_ANCHOR_DATE)
    end = user_input.get(CONF_END_DATE)
    return bool(anchor and end and str(end)[:10] < str(anchor)[:10])


def dose_errors(user_input: dict[str, Any]) -> dict[str, str]:
    """Field -> error key for a dose form (empty when valid)."""
    errors: dict[str, str] = {}
    if not _TIME.match(str(user_input.get(CONF_TIME, "")).strip()):
        errors[CONF_TIME] = "invalid_time"
    if not str(user_input.get(CONF_MEDS, "")).strip():
        errors[CONF_MEDS] = "required"
    if end_before_start(user_input):
        errors[CONF_END_DATE] = "end_before_start"
    return errors


def dose_slug(dose: dict[str, Any]) -> str:
    """Time + medications, as a slug: what a new dose's id starts from, and
    what makes two doses duplicates of each other."""
    return slugify(
        str(dose.get(CONF_TIME, ""))[:5] + "_" + str(dose.get(CONF_MEDS, ""))
    )


def dose_ident(dose: dict[str, Any]) -> str:
    """What a dose's entities are keyed by: its id. A dose saved before ids
    existed has none yet, and is keyed by its slug, which is exactly what its
    id becomes (see ensure_dose_ids), so nothing about it changes."""
    return str(dose.get(CONF_DOSE_ID) or "") or dose_slug(dose)


def new_dose_id(doses: list[dict[str, Any]], dose: dict[str, Any]) -> str:
    """An id for a dose being added: its slug, made distinct from every id in
    use (an earlier dose may have been created with this time and name and
    moved since)."""
    taken = {dose_ident(d) for d in doses}
    base = dose_slug(dose) or "dose"
    candidate, n = base, 1
    while candidate in taken:
        n += 1
        candidate = f"{base}_{n}"
    return candidate


def ensure_dose_ids(doses: list[dict[str, Any]]) -> list[dict[str, Any]] | None:
    """The doses with an id on each, or None when they all have one."""
    if all(d.get(CONF_DOSE_ID) for d in doses):
        return None
    out: list[dict[str, Any]] = []
    for dose in doses:
        if dose.get(CONF_DOSE_ID):
            out.append(dose)
        else:
            # Its current key first; only a clash (which cannot exist among
            # saved doses) would make new_dose_id pick another.
            out.append({**dose, CONF_DOSE_ID: new_dose_id(out, dose)})
    return out


def dose_key_exists(
    doses: list[dict[str, Any]], dose: dict[str, Any], skip_index: int | None = None
) -> bool:
    """Whether another dose already has this time + medications. Two such
    doses could not be told apart. skip_index ignores the dose being edited."""
    target = dose_slug(dose)
    return any(i != skip_index and dose_slug(d) == target for i, d in enumerate(doses))


def supply_record(med: str, user_input: dict[str, Any]) -> dict[str, Any]:
    """A supply record from form input, keyed by medication."""
    return {
        CONF_SUPPLY_MED: med,
        CONF_SUPPLY_UNITS: int(float(user_input[CONF_SUPPLY_UNITS])),
        CONF_SUPPLY_UNIT: str(user_input.get(CONF_SUPPLY_UNIT, "") or "").strip(),
        CONF_SUPPLY_PER_DOSE: float(user_input[CONF_SUPPLY_PER_DOSE]),
        CONF_SUPPLY_THRESHOLD: int(float(user_input[CONF_SUPPLY_THRESHOLD])),
        CONF_SUPPLY_REFILL_TO: int(float(user_input[CONF_SUPPLY_REFILL_TO])),
        CONF_SUPPLY_REFILL_ADD: bool(user_input.get(CONF_SUPPLY_REFILL_ADD, False)),
        CONF_SUPPLY_COST: float(user_input.get(CONF_SUPPLY_COST, 0) or 0),
        CONF_SUPPLY_REFILLS: int(float(user_input.get(CONF_SUPPLY_REFILLS, 0) or 0)),
    }


def medication_record(name: str, user_input: dict[str, Any]) -> dict[str, Any]:
    """A medication-detail record from form input, keyed by name."""

    def text(key: str) -> str:
        return str(user_input.get(key, "") or "").strip()

    record = {
        CONF_MED_NAME: name,
        CONF_MED_FULL_NAME: text(CONF_MED_FULL_NAME),
        CONF_MED_STRENGTH: text(CONF_MED_STRENGTH),
        CONF_MED_BRAND: text(CONF_MED_BRAND),
        CONF_MED_PRESCRIBED_FOR: text(CONF_MED_PRESCRIBED_FOR),
        CONF_MED_DOSAGE: text(CONF_MED_DOSAGE),
        CONF_MED_PRESCRIBER: text(CONF_MED_PRESCRIBER),
    }
    if text(CONF_MED_STOPPED):  # kept only while the medication is stopped
        record[CONF_MED_STOPPED] = text(CONF_MED_STOPPED)
    return record


def without_medication(
    doses: list[dict[str, Any]], name: str
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """The doses with one medication taken out, and the doses that were
    replaced (their entities are keyed by time + medications, so they go).

    A dose that held only that medication is dropped. A dose that would now
    match another one (same time, same remaining medications) merges into it.
    """
    kept: list[dict[str, Any]] = []
    replaced: list[dict[str, Any]] = []
    edited: list[dict[str, Any]] = []
    for dose in doses:
        meds = split_medications(str(dose.get(CONF_MEDS, "")))
        if name not in meds:
            kept.append(dose)
            continue
        replaced.append(dose)
        rest = [m for m in meds if m != name]
        if rest:
            new = {**dose, CONF_MEDS: ", ".join(rest)}
            kept.append(new)
            edited.append(new)
    for new in edited:
        if any(d is not new and dose_slug(d) == dose_slug(new) for d in kept):
            kept = [d for d in kept if d is not new]
    return kept, replaced


AS_NEEDED_TIME = "00:00"  # an as-needed entry has no time; its record needs one


def is_as_needed_for(dose: dict[str, Any], name: str) -> bool:
    """Is this the as-needed entry of exactly this one medication?"""
    return (
        dose.get(CONF_SCHEDULE_TYPE) == SCHEDULE_PRN
        and str(dose.get(CONF_MEDS, "")).strip().lower() == name.strip().lower()
    )


def set_as_needed(
    doses: list[dict[str, Any]], name: str, setting: dict[str, Any], today: date
) -> tuple[list[dict[str, Any]], dict[str, Any] | None, dict[str, Any] | None]:
    """Turn "take as needed" on or off for one medication.

    Behind it is an as-needed dose of just that medication: it is created,
    updated in place, or removed. Returns the doses, the entry it replaced or
    removed (or None), and the entry now in force (or None)."""
    old = next((d for d in doses if is_as_needed_for(d, name)), None)
    rest = [d for d in doses if d is not old]
    if not setting.get("on"):
        return rest, old, None
    amount = float(setting.get("amount") or 1)
    new = dose_from_input(
        {
            **(old or {}),
            CONF_TIME: (old or {}).get(CONF_TIME, AS_NEEDED_TIME),
            CONF_MEDS: (old or {}).get(CONF_MEDS, name),
            CONF_SCHEDULE_TYPE: SCHEDULE_PRN,
            CONF_MIN_INTERVAL_HOURS: setting.get(CONF_MIN_INTERVAL_HOURS) or 0,
            CONF_MAX_PER_DAY: setting.get(CONF_MAX_PER_DAY) or 0,
            CONF_AMOUNTS: {name: amount},
        },
        today,
    )
    new[CONF_DOSE_ID] = dose_ident(old) if old is not None else new_dose_id(rest, new)
    if old is not None and old.get(CONF_DOSE_CREATED):
        new[CONF_DOSE_CREATED] = old[CONF_DOSE_CREATED]
    index = doses.index(old) if old is not None else len(rest)
    return [*rest[:index], new, *rest[index:]], old, new


def rename_medication(options: dict[str, Any], old: str, new: str) -> dict[str, Any]:
    """The options with one medication renamed everywhere it is referred to:
    its details, its supply, the groups it is in and the doses that list it.
    (A dose keeps its id, so its entities are untouched; the supply's are
    carried over by the caller.)

    Raises ValueError when the new name is not usable."""
    new = new.strip()
    if not new:
        raise ValueError("med_name: required")
    if split_medications(new) != [new]:
        raise ValueError("med_name: cannot contain a comma, & or +")
    same = lambda a, b: str(a).strip().lower() == str(b).strip().lower()  # noqa: E731
    swap = lambda name: new if same(name, old) else name  # noqa: E731

    def swap_amounts(amounts: dict[str, Any] | None) -> dict[str, Any]:
        return {swap(k): v for k, v in (amounts or {}).items()}

    out = dict(options)
    out[CONF_MEDICATIONS] = [
        {**m, CONF_MED_NAME: swap(m.get(CONF_MED_NAME, ""))}
        for m in options.get(CONF_MEDICATIONS) or []
    ]
    out[CONF_SUPPLIES] = [
        {**s, CONF_SUPPLY_MED: swap(s.get(CONF_SUPPLY_MED, ""))}
        for s in options.get(CONF_SUPPLIES) or []
    ]
    groups = []
    for group in options.get(CONF_GROUPS) or []:
        renamed = {**group, CONF_GROUP_MEDS: [swap(m) for m in group[CONF_GROUP_MEDS]]}
        if group.get(CONF_AMOUNTS):
            renamed[CONF_AMOUNTS] = swap_amounts(group[CONF_AMOUNTS])
        groups.append(renamed)
    out[CONF_GROUPS] = groups
    doses = []
    for dose in options.get(CONF_DOSES) or []:
        parts = split_medications(str(dose.get(CONF_MEDS, "")))
        if not any(same(p, old) for p in parts):
            doses.append(dose)
            continue
        renamed = {**dose, CONF_MEDS: ", ".join(swap(p) for p in parts)}
        if dose.get(CONF_AMOUNTS):
            renamed[CONF_AMOUNTS] = swap_amounts(dose[CONF_AMOUNTS])
        doses.append(renamed)
    out[CONF_DOSES] = doses
    return out


def known_medications(options: dict[str, Any]) -> set[str]:
    """Every medication this person or pet has, lower-cased: those with
    details, those in a group, and those a dose names (through its groups)."""
    groups = options.get(CONF_GROUPS)
    names = {str(m.get(CONF_MED_NAME, "")) for m in options.get(CONF_MEDICATIONS) or []}
    names |= {str(m) for g in groups or [] for m in g.get(CONF_GROUP_MEDS) or []}
    for dose in options.get(CONF_DOSES) or []:
        names |= set(
            split_medications(expand_medications(str(dose.get(CONF_MEDS, "")), groups))
        )
    return {n.strip().lower() for n in names if n.strip()}


def medication_names(options: dict[str, Any]) -> set[str]:
    """Every name already in use, lower-cased, which a new or renamed
    medication may not take: the medications, plus group names and supplies."""
    names = {str(g.get(CONF_GROUP_NAME, "")) for g in options.get(CONF_GROUPS) or []}
    names |= {str(s.get(CONF_SUPPLY_MED, "")) for s in options.get(CONF_SUPPLIES) or []}
    return known_medications(options) | {n.strip().lower() for n in names if n.strip()}
