"""Shared validation for doses, supplies and medication details.

One module used by both the "add patient" settings screens and the panel's
websocket API, so the two can never disagree about what a valid dose is.
"""

from datetime import date

import pytest

from entity_test_support import load_entities

TODAY = date(2026, 11, 28)


@pytest.fixture
def el():
    with load_entities("edit_logic") as loaded:
        yield loaded.edit_logic


def test_weekly_dose_record(el):
    dose = el.dose_from_input(
        {"time": "08:00:00", "meds": "Thyroid pill", "days": ["mon", "fri"]}, TODAY
    )
    assert dose == {
        "time": "08:00",
        "meds": "Thyroid pill",
        "schedule_type": "weekdays",
        "dose_units": 0.0,
        "ask_units": False,
        "days": ["mon", "fri"],
    }


def test_weekly_dose_defaults_to_every_day(el):
    dose = el.dose_from_input({"time": "20:00", "meds": "Evening pills"}, TODAY)
    assert dose["days"] == ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]


def test_interval_dose_defaults_start_to_today(el):
    dose = el.dose_from_input(
        {
            "time": "08:00",
            "meds": "B12",
            "schedule_type": "interval",
            "interval_days": 3,
        },
        TODAY,
    )
    assert dose["interval_days"] == 3
    assert dose["anchor_date"] == "2026-11-28"


def test_cycle_and_monthly_fields(el):
    cycle = el.dose_from_input(
        {
            "time": "08:00",
            "meds": "Pill",
            "schedule_type": "cycle",
            "cycle_on": 21,
            "cycle_off": 7,
        },
        TODAY,
    )
    assert (cycle["cycle_on"], cycle["cycle_off"]) == (21, 7)
    monthly = el.dose_from_input(
        {
            "time": "08:00",
            "meds": "Shot",
            "schedule_type": "monthly",
            "month_days": ["1", "15"],
        },
        TODAY,
    )
    assert monthly["month_days"] == [1, 15]


def test_prn_has_no_dates_and_keeps_guards(el):
    dose = el.dose_from_input(
        {
            "time": "00:00",
            "meds": "Ibuprofen",
            "schedule_type": "prn",
            "min_interval_hours": 4,
            "max_per_day": 3,
            "end_date": "2026-12-31",
        },
        TODAY,
    )
    assert dose["min_interval_hours"] == 4.0
    assert dose["max_per_day"] == 3
    assert "end_date" not in dose


def test_end_date_kept_for_scheduled(el):
    dose = el.dose_from_input(
        {"time": "08:00", "meds": "Antibiotic", "end_date": "2026-12-05"}, TODAY
    )
    assert dose["end_date"] == "2026-12-05"


def test_dose_errors(el):
    assert el.dose_errors({"time": "08:00", "meds": "Pill"}) == {}
    assert el.dose_errors({"time": "8am", "meds": "Pill"}) == {"time": "invalid_time"}
    assert el.dose_errors({"time": "08:00", "meds": "  "}) == {"meds": "required"}
    assert el.dose_errors(
        {
            "time": "08:00",
            "meds": "Pill",
            "anchor_date": "2026-12-10",
            "end_date": "2026-12-01",
        }
    ) == {"end_date": "end_before_start"}


def test_duplicate_dose_detection(el):
    doses = [
        {"time": "08:00", "meds": "Morning pills"},
        {"time": "20:00", "meds": "Evening pills"},
    ]
    assert el.dose_key_exists(doses, {"time": "08:00", "meds": "Morning pills"})
    # Editing dose 0 in place is not a duplicate of itself.
    assert not el.dose_key_exists(
        doses, {"time": "08:00", "meds": "Morning pills"}, skip_index=0
    )
    assert not el.dose_key_exists(doses, {"time": "09:00", "meds": "Morning pills"})


def test_supply_record(el):
    record = el.supply_record(
        "Thyroid pill",
        {
            "supply_units": "30",
            "supply_per_dose": "1",
            "supply_threshold": 7,
            "supply_refill_to": 30,
            "supply_unit": " tablets ",
        },
    )
    assert record["supply_med"] == "Thyroid pill"
    assert record["supply_units"] == 30
    assert record["supply_per_dose"] == 1.0
    assert record["supply_unit"] == "tablets"
    assert record["supply_refill_add"] is False
    assert record["supply_cost"] == 0.0


def test_medication_record(el):
    record = el.medication_record(
        "Thyroid pill", {"full_name": " Levothyroxine ", "strength": "50 mcg"}
    )
    assert record == {
        "med_name": "Thyroid pill",
        "full_name": "Levothyroxine",
        "strength": "50 mcg",
        "brand": "",
        "prescribed_for": "",
        "dosage": "",
        "prescriber": "",
    }
    seen = el.medication_record("Thyroid pill", {"prescriber": "  Dr Patel "})
    assert seen["prescriber"] == "Dr Patel"


def test_without_medication_edits_or_drops_each_dose(el):
    without_medication = el.without_medication
    doses = [
        {"time": "08:00", "meds": "Vitamin D, Magnesium"},
        {"time": "20:00", "meds": "Vitamin D"},
        {"time": "08:00", "meds": "Magnesium & Zinc"},
        {"time": "08:00", "meds": "Magnesium"},
    ]
    kept, replaced = without_medication(doses, "Vitamin D")
    # The 08:00 dose loses it and would now duplicate the last one, so it merges
    # into it; the 20:00 dose held nothing else and goes.
    assert kept == [
        {"time": "08:00", "meds": "Magnesium & Zinc"},
        {"time": "08:00", "meds": "Magnesium"},
    ]
    assert replaced == [doses[0], doses[1]]
    assert without_medication(doses, "Aspirin") == (doses, [])


def test_auto_mark_is_kept_for_a_dose_with_its_own_time_and_never_asks(el):
    dose = el.dose_from_input(
        {"time": "21:00", "meds": "Night pill", "auto_mark": True, "ask_units": True},
        TODAY,
    )
    assert dose["auto_mark"] is True
    assert dose["ask_units"] is False
    plain = el.dose_from_input(
        {"time": "21:00", "meds": "Night pill", "auto_mark": False}, TODAY
    )
    assert "auto_mark" not in plain


@pytest.mark.parametrize("schedule_type", ["prn", "relative"])
def test_auto_mark_is_dropped_where_a_dose_has_no_time_of_its_own(el, schedule_type):
    dose = el.dose_from_input(
        {
            "time": "21:00",
            "meds": "Night pill",
            "schedule_type": schedule_type,
            "auto_mark": True,
        },
        TODAY,
    )
    assert "auto_mark" not in dose
