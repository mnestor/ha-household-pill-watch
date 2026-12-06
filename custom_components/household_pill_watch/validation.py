"""What the panel's websocket API accepts.

Anyone who may manage a person can send these commands directly, without the
panel's forms. So every value is checked here for type, range and length
before anything is saved: a number Home Assistant cannot store, or a name of
megabytes, must never reach the config entry.
"""

from __future__ import annotations

import math
from datetime import date
from typing import Any

import voluptuous as vol

from .const import (
    CONF_AMOUNTS,
    CONF_ANCHOR_DATE,
    CONF_ASK_UNITS,
    CONF_AUTO_MARK,
    CONF_CYCLE_OFF,
    CONF_CYCLE_ON,
    CONF_DAYS,
    CONF_DOSE_UNITS,
    CONF_END_DATE,
    CONF_GROUP_MEDS,
    CONF_GROUP_NAME,
    CONF_INTERVAL_DAYS,
    CONF_MAX_PER_DAY,
    CONF_MED_BRAND,
    CONF_MED_DOSAGE,
    CONF_MED_FULL_NAME,
    CONF_MED_NAME,
    CONF_MED_PRESCRIBED_FOR,
    CONF_MED_PRESCRIBER,
    CONF_MED_STOPPED,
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
    MAX_DOSE_AMOUNT,
    SCHEDULE_CYCLE,
    SCHEDULE_INTERVAL,
    SCHEDULE_MONTHLY,
    SCHEDULE_PRN,
    SCHEDULE_RELATIVE,
    SCHEDULE_WEEKDAYS,
    TIME_PATTERN,
    WEEKDAYS,
    split_medications,
)

MAX_NAME = 80  # a medication or group name
MAX_TEXT = 200  # a detail: strength, brand, doctor
MAX_NOTE = 500  # dosage instructions
MAX_ID = 255  # an entity id, a device id, a service name
# How many of each one person or pet can hold.
MAX_DOSES = 100
MAX_MEDICATIONS = 200
MAX_GROUPS = 50
MAX_SUPPLIES = 200
MAX_GROUP_MEDS = 50
MAX_COUNT = 100000  # units on hand
MAX_AMOUNT = MAX_DOSE_AMOUNT  # units in one dose


def number(low: float, high: float, whole: bool = False):
    """A finite number in a range. Forms send some numbers as text, so "45"
    counts; true and false do not."""

    def check(value: Any) -> float | int:
        if isinstance(value, bool) or not isinstance(value, (int, float, str)):
            raise vol.Invalid("must be a number")
        try:
            n = float(value)
        except ValueError as err:
            raise vol.Invalid("must be a number") from err
        if not math.isfinite(n) or not low <= n <= high:
            raise vol.Invalid(f"must be between {low} and {high}")
        return int(n) if whole else n

    return check


def text(limit: int):
    return vol.Any(None, vol.All(str, vol.Length(max=limit)))


def _named(value: Any) -> str:
    if not isinstance(value, str):
        raise vol.Invalid("must be text")
    value = value.strip()
    if not value:
        raise vol.Invalid("required")
    if len(value) > MAX_NAME:
        raise vol.Invalid(f"must be at most {MAX_NAME} characters")
    return value


NAME = _named
# A name looked up, not saved: only its size matters, and a name saved before
# the limit existed must still be found.
LOOKUP = vol.All(str, vol.Length(max=MAX_ID))


def _medications(value: Any) -> str:
    """A dose's medications: names (or one group's name) in one string."""
    if not isinstance(value, str):
        raise vol.Invalid("must be text")
    parts = split_medications(value)
    if len(parts) > MAX_GROUP_MEDS or any(len(p) > MAX_NAME for p in parts):
        raise vol.Invalid("too long")
    return value


def _iso_date(value: Any) -> str | None:
    if value in (None, ""):
        return None
    if not isinstance(value, str) or len(value) > 32:
        raise vol.Invalid("must be a date")
    try:
        date.fromisoformat(value[:10])
    except ValueError as err:
        raise vol.Invalid("must be a date") from err
    return value


_FLAG = vol.Any(None, bool)
_AMOUNTS = vol.Any(
    None,
    vol.All(
        {vol.All(str, vol.Length(max=MAX_NAME)): number(0, MAX_AMOUNT)},
        vol.Length(max=MAX_GROUP_MEDS),
    ),
)
_HOURS_APART = number(0, 168)
_A_DAY = number(0, 99, whole=True)

DOSE_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_TIME): vol.All(str, vol.Strip, vol.Match(TIME_PATTERN)),
        vol.Required(CONF_MEDS): _medications,
        vol.Optional(CONF_SCHEDULE_TYPE): vol.In(
            [
                SCHEDULE_WEEKDAYS,
                SCHEDULE_INTERVAL,
                SCHEDULE_CYCLE,
                SCHEDULE_MONTHLY,
                SCHEDULE_RELATIVE,
                SCHEDULE_PRN,
            ]
        ),
        vol.Optional(CONF_DOSE_UNITS): vol.Any(None, number(0, MAX_AMOUNT)),
        vol.Optional(CONF_ASK_UNITS): _FLAG,
        vol.Optional(CONF_AUTO_MARK): _FLAG,
        vol.Optional(CONF_DAYS): vol.Any(
            None, vol.All([vol.In(WEEKDAYS)], vol.Length(max=7))
        ),
        vol.Optional(CONF_INTERVAL_DAYS): number(1, 365, whole=True),
        vol.Optional(CONF_CYCLE_ON): number(1, 365, whole=True),
        vol.Optional(CONF_CYCLE_OFF): number(0, 365, whole=True),
        vol.Optional(CONF_MONTH_DAYS): vol.Any(
            None, vol.All([number(1, 31, whole=True)], vol.Length(max=31))
        ),
        vol.Optional(CONF_RELATIVE_COUNT): number(2, 12, whole=True),
        vol.Optional(CONF_RELATIVE_OFFSET_HOURS): number(0.25, 24),
        vol.Optional(CONF_MIN_INTERVAL_HOURS): _HOURS_APART,
        vol.Optional(CONF_MAX_PER_DAY): _A_DAY,
        vol.Optional(CONF_ANCHOR_DATE): _iso_date,
        vol.Optional(CONF_END_DATE): _iso_date,
        vol.Optional(CONF_AMOUNTS): _AMOUNTS,
    },
    extra=vol.REMOVE_EXTRA,
)

SUPPLY_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_SUPPLY_MED): NAME,
        vol.Required(CONF_SUPPLY_UNITS): number(0, MAX_COUNT, whole=True),
        vol.Optional(CONF_SUPPLY_UNIT): text(30),
        vol.Required(CONF_SUPPLY_PER_DOSE): number(0, MAX_AMOUNT),
        vol.Required(CONF_SUPPLY_THRESHOLD): number(0, MAX_COUNT, whole=True),
        vol.Required(CONF_SUPPLY_REFILL_TO): number(0, MAX_COUNT, whole=True),
        vol.Optional(CONF_SUPPLY_REFILL_ADD): _FLAG,
        vol.Optional(CONF_SUPPLY_COST): vol.Any(None, number(0, 1000000)),
        vol.Optional(CONF_SUPPLY_REFILLS): vol.Any(None, number(0, 999, whole=True)),
    },
    extra=vol.REMOVE_EXTRA,
)

AS_NEEDED_SCHEMA = vol.Schema(
    {
        vol.Optional("on"): _FLAG,
        vol.Optional("amount"): vol.Any(None, number(0.01, MAX_AMOUNT)),
        vol.Optional(CONF_MIN_INTERVAL_HOURS): vol.Any(None, _HOURS_APART),
        vol.Optional(CONF_MAX_PER_DAY): vol.Any(None, _A_DAY),
    },
    extra=vol.REMOVE_EXTRA,
)

MEDICATION_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_MED_NAME): NAME,
        vol.Optional(CONF_MED_FULL_NAME): text(MAX_TEXT),
        vol.Optional(CONF_MED_STRENGTH): text(MAX_TEXT),
        vol.Optional(CONF_MED_BRAND): text(MAX_TEXT),
        vol.Optional(CONF_MED_PRESCRIBED_FOR): text(MAX_TEXT),
        vol.Optional(CONF_MED_DOSAGE): text(MAX_NOTE),
        vol.Optional(CONF_MED_PRESCRIBER): text(MAX_TEXT),
        vol.Optional(CONF_MED_STOPPED): _iso_date,
        vol.Optional("as_needed"): vol.Any(None, AS_NEEDED_SCHEMA),
    },
    extra=vol.REMOVE_EXTRA,
)

GROUP_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_GROUP_NAME): NAME,
        vol.Required(CONF_GROUP_MEDS): vol.All([NAME], vol.Length(max=MAX_GROUP_MEDS)),
        vol.Optional(CONF_AMOUNTS): _AMOUNTS,
    },
    extra=vol.REMOVE_EXTRA,
)


def problem(err: vol.Invalid) -> str:
    """One line a person can act on: which field, and what is wrong with it."""
    where = ".".join(str(part) for part in err.path)
    return f"{where}: {err.error_message}" if where else err.error_message
