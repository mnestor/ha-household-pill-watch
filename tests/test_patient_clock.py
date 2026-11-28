"""Unit tests for the per-patient clock (patient_clock.py).

A patient linked to a Home Assistant person follows the time zone their phone
reports (the "Time Zone" attribute of the phone's Geocoded Location sensor), so
a dose set for 08:00 fires at 08:00 wherever that person is. patient_clock.py has
no Home Assistant imports, so it is loaded in isolation like const.py.
"""

import importlib.util
from datetime import date, datetime, timezone
from pathlib import Path
from types import SimpleNamespace
from zoneinfo import ZoneInfo

import pytest

_MODULE = (
    Path(__file__).resolve().parent.parent
    / "custom_components"
    / "household_pill_watch"
    / "patient_clock.py"
)
_spec = importlib.util.spec_from_file_location("patient_clock", _MODULE)
patient_clock = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(patient_clock)

NY = ZoneInfo("America/New_York")
DENVER = ZoneInfo("America/Denver")
UTC = timezone.utc


def entry(entity_id, device_id, platform="mobile_app", unique_id="", disabled=None):
    """A minimal entity-registry entry."""
    return SimpleNamespace(
        entity_id=entity_id,
        device_id=device_id,
        platform=platform,
        unique_id=unique_id,
        disabled_by=disabled,
    )


# --- phone_devices_for_person ------------------------------------------------

# Mirrors the real person.mike: a Mac, iPhone and iPad from the Mobile App, plus
# BLE, Bermuda and iCloud3 trackers that are not phones the integration can use.
MIKE_TRACKERS = [
    "device_tracker.fafnir",
    "device_tracker.mike_iphone_2",
    "device_tracker.mike_watch",
    "device_tracker.mike_watch_bermuda_tracker",
    "device_tracker.mike_nestors_ipad",
    "device_tracker.mike_iphone",
]
MIKE_REGISTRY = [
    entry("device_tracker.fafnir", "dev_mac"),
    entry("device_tracker.mike_iphone_2", "dev_iphone"),
    entry("device_tracker.mike_watch", "dev_ble", platform="private_ble_device"),
    entry("device_tracker.mike_watch_bermuda_tracker", "dev_berm", platform="bermuda"),
    entry("device_tracker.mike_nestors_ipad", "dev_ipad"),
    entry("device_tracker.mike_iphone", "dev_icloud", platform="icloud3"),
]


def test_phone_devices_only_mobile_app_in_person_order():
    assert patient_clock.phone_devices_for_person(MIKE_TRACKERS, MIKE_REGISTRY) == [
        "dev_mac",
        "dev_iphone",
        "dev_ipad",
    ]


def test_phone_devices_skips_trackers_missing_from_registry_or_without_device():
    registry = [
        entry("device_tracker.a", None),
        entry("device_tracker.b", "dev_b"),
    ]
    trackers = ["device_tracker.ghost", "device_tracker.a", "device_tracker.b"]
    assert patient_clock.phone_devices_for_person(trackers, registry) == ["dev_b"]


def test_phone_devices_deduplicates_a_device_with_two_trackers():
    registry = [
        entry("device_tracker.a", "dev_x"),
        entry("device_tracker.b", "dev_x"),
    ]
    trackers = ["device_tracker.a", "device_tracker.b"]
    assert patient_clock.phone_devices_for_person(trackers, registry) == ["dev_x"]


def test_phone_devices_skips_disabled_trackers():
    registry = [entry("device_tracker.a", "dev_a", disabled="user")]
    assert patient_clock.phone_devices_for_person(["device_tracker.a"], registry) == []


def test_phone_devices_none_trackers():
    assert patient_clock.phone_devices_for_person(None, MIKE_REGISTRY) == []


# --- pick_geocoded_entity ----------------------------------------------------

GEO_REGISTRY = [
    entry(
        "sensor.mike_iphone_battery",
        "dev_iphone",
        unique_id="abc_battery_level",
    ),
    entry(
        "sensor.mike_iphone_geocoded_location",
        "dev_iphone",
        unique_id="abc_geocoded_location",
    ),
    entry(
        "sensor.mike_ipad_geocoded_location",
        "dev_ipad",
        unique_id="def_geocoded_location",
    ),
    entry(
        "sensor.someone_else_geocoded",
        "dev_other",
        platform="other_integration",
        unique_id="x_geocoded_location",
    ),
]


def test_pick_geocoded_entity_for_the_chosen_phone():
    assert (
        patient_clock.pick_geocoded_entity(GEO_REGISTRY, "dev_iphone")
        == "sensor.mike_iphone_geocoded_location"
    )


def test_pick_geocoded_entity_not_another_device_of_the_same_person():
    assert (
        patient_clock.pick_geocoded_entity(GEO_REGISTRY, "dev_ipad")
        == "sensor.mike_ipad_geocoded_location"
    )


def test_pick_geocoded_entity_ignores_other_platforms():
    assert patient_clock.pick_geocoded_entity(GEO_REGISTRY, "dev_other") is None


def test_pick_geocoded_entity_ignores_disabled_sensor():
    registry = [
        entry(
            "sensor.p_geocoded_location",
            "dev_p",
            unique_id="p_geocoded_location",
            disabled="user",
        )
    ]
    assert patient_clock.pick_geocoded_entity(registry, "dev_p") is None


def test_pick_geocoded_entity_none_device():
    assert patient_clock.pick_geocoded_entity(GEO_REGISTRY, None) is None


# --- resolve_time_zone -------------------------------------------------------


def test_resolve_valid_zone_becomes_last_valid():
    tz, last = patient_clock.resolve_time_zone("America/Denver", None, NY)
    assert tz == DENVER
    assert last == "America/Denver"


@pytest.mark.parametrize("raw", [None, "", "unknown", "unavailable", "Not/AZone", 5])
def test_resolve_bad_value_keeps_last_valid_not_home(raw):
    # The phone dropped its sensor mid-trip: keep Denver, do not snap back to
    # New York (which is what the old person_clock.py script did).
    tz, last = patient_clock.resolve_time_zone(raw, "America/Denver", NY)
    assert tz == DENVER
    assert last == "America/Denver"


def test_resolve_bad_value_with_no_history_uses_default():
    tz, last = patient_clock.resolve_time_zone(None, None, NY)
    assert tz == NY
    assert last is None


def test_resolve_corrupt_last_valid_uses_default():
    tz, last = patient_clock.resolve_time_zone(None, "Bogus/Zone", NY)
    assert tz == NY
    assert last is None


def test_resolve_strips_whitespace():
    tz, last = patient_clock.resolve_time_zone(" America/Denver ", None, NY)
    assert tz == DENVER
    assert last == "America/Denver"


# --- next_local_occurrence ---------------------------------------------------


def utc(*args):
    return datetime(*args, tzinfo=UTC)


def test_next_occurrence_later_today():
    # 06:00 in New York (EST, UTC-5) -> next 08:00 NY is 13:00 UTC same day.
    now = utc(2026, 11, 28, 11, 0)
    assert patient_clock.next_local_occurrence(now, NY, 8, 0) == utc(
        2026, 11, 28, 13, 0
    )


def test_next_occurrence_already_passed_is_tomorrow():
    now = utc(2026, 11, 28, 14, 0)  # 09:00 NY
    assert patient_clock.next_local_occurrence(now, NY, 8, 0) == utc(
        2026, 11, 29, 13, 0
    )


def test_next_occurrence_exactly_now_is_tomorrow():
    # Strictly after now, so a callback firing at 08:00 does not re-arm itself
    # for the same instant.
    now = utc(2026, 11, 28, 13, 0)
    assert patient_clock.next_local_occurrence(now, NY, 8, 0) == utc(
        2026, 11, 29, 13, 0
    )


def test_next_occurrence_follows_the_patient_zone():
    # Same instant, but the patient is in Denver (MST, UTC-7): 08:00 Denver is
    # 15:00 UTC, two hours after 08:00 New York.
    now = utc(2026, 11, 28, 11, 0)
    assert patient_clock.next_local_occurrence(now, DENVER, 8, 0) == utc(
        2026, 11, 28, 15, 0
    )


def test_next_occurrence_across_spring_forward_gap():
    # 2027-03-14 02:30 does not exist in New York (clocks jump 02:00 -> 03:00).
    # The callback must still fire that day, once, not be skipped to the 15th.
    now = utc(2027, 3, 14, 5, 0)  # 00:00 EST
    fired = patient_clock.next_local_occurrence(now, NY, 2, 30)
    assert fired.astimezone(NY).date().isoformat() == "2027-03-14"
    assert utc(2027, 3, 14, 6, 0) <= fired <= utc(2027, 3, 14, 8, 0)


def test_next_occurrence_fall_back_fires_once_not_twice():
    # 2026-11-01 01:30 happens twice in New York. After the first one has
    # fired, the next occurrence is the following day, not the repeat an hour
    # later.
    first = patient_clock.next_local_occurrence(utc(2026, 11, 1, 4, 0), NY, 1, 30)
    assert first == utc(2026, 11, 1, 5, 30)  # 01:30 EDT
    again = patient_clock.next_local_occurrence(first, NY, 1, 30)
    assert again == utc(2026, 11, 2, 6, 30)  # 01:30 EST next day


def test_next_occurrence_with_seconds():
    now = utc(2026, 11, 28, 5, 0)
    assert patient_clock.next_local_occurrence(now, NY, 0, 1, 30) == utc(
        2026, 11, 28, 5, 1, 30
    )


def test_next_occurrence_returns_utc():
    fired = patient_clock.next_local_occurrence(utc(2026, 11, 28, 11, 0), NY, 8, 0)
    assert fired.utcoffset().total_seconds() == 0


# --- PatientClock -------------------------------------------------------------


def test_clock_without_source_uses_default_zone():
    clock = patient_clock.PatientClock(NY)
    assert clock.tz == NY
    assert clock.time_zone_name == "America/New_York"
    assert clock.now(utc(2026, 11, 28, 13, 0)) == datetime(
        2026, 11, 28, 8, 0, tzinfo=NY
    )


def test_clock_update_reports_change_once():
    clock = patient_clock.PatientClock(NY)
    assert clock.update("America/Denver") is True
    assert clock.tz == DENVER
    assert clock.last_valid == "America/Denver"
    assert clock.update("America/Denver") is False


def test_clock_update_bad_value_keeps_zone_and_reports_no_change():
    clock = patient_clock.PatientClock(NY, last_valid="America/Denver")
    assert clock.tz == DENVER
    assert clock.update("unavailable") is False
    assert clock.tz == DENVER


def test_clock_restores_last_valid_on_start():
    # After a restart the stored last-valid zone is used until the phone
    # reports again.
    clock = patient_clock.PatientClock(NY, last_valid="America/Denver")
    assert clock.now(utc(2026, 11, 28, 15, 0)) == datetime(
        2026, 11, 28, 8, 0, tzinfo=DENVER
    )


def test_clock_now_defaults_to_real_time():
    clock = patient_clock.PatientClock(NY)
    assert clock.now().tzinfo == NY


def test_clock_local_converts_aware_datetime():
    clock = patient_clock.PatientClock(DENVER)
    assert clock.local(utc(2026, 11, 28, 15, 0)) == datetime(
        2026, 11, 28, 8, 0, tzinfo=DENVER
    )


def test_clock_today_at_builds_patient_local_instant():
    clock = patient_clock.PatientClock(DENVER)
    when = clock.today_at(utc(2026, 11, 28, 12, 0), 8, 0)
    assert when == datetime(2026, 11, 28, 8, 0, tzinfo=DENVER)


# --- DailyLocalTrigger --------------------------------------------------------
# Drives the daily reset (and other once-a-day jobs) on the patient's wall
# clock: at most once per local date, with a catch-up when a time-zone change
# jumps over the reset time.


def trigger_at(tz, now, hour=0, minute=1):
    clock = patient_clock.PatientClock(tz)
    trig = patient_clock.DailyLocalTrigger(hour, minute)
    trig.start(clock, now)
    return clock, trig


def test_trigger_started_after_todays_time_counts_today_as_done():
    # Started at 09:00 NY: today's 00:01 already happened, so next is tomorrow.
    clock, trig = trigger_at(NY, utc(2026, 11, 28, 14, 0))
    assert trig.next_fire(clock, utc(2026, 11, 28, 14, 0)) == utc(2026, 11, 29, 5, 1)
    assert trig.try_fire(clock, utc(2026, 11, 28, 14, 0)) is False


def test_trigger_fires_once_per_local_date():
    clock, trig = trigger_at(NY, utc(2026, 11, 28, 14, 0))
    at = utc(2026, 11, 29, 5, 1)
    assert trig.try_fire(clock, at) is True
    assert trig.try_fire(clock, at) is False


def test_trigger_no_catch_up_when_zone_change_does_not_cross_reset():
    # Denver 20:00 -> New York 22:00, same date: nothing to catch up.
    clock, trig = trigger_at(DENVER, utc(2026, 11, 29, 3, 0))
    clock.update("America/New_York")
    assert trig.catch_up(clock, utc(2026, 11, 29, 3, 0)) is False
    assert trig.next_fire(clock, utc(2026, 11, 29, 3, 0)) == utc(2026, 11, 29, 5, 1)


def test_trigger_flying_east_past_reset_catches_up():
    # 23:50 Nov 28 in Denver; land and the phone reports New York, where it is
    # already 01:50 Nov 29. The 00:01 reset for Nov 29 was jumped over, so it
    # runs now, otherwise yesterday's "given" flags would hide today's doses.
    now = utc(2026, 11, 29, 6, 50)
    clock, trig = trigger_at(DENVER, now)
    clock.update("America/New_York")
    assert trig.catch_up(clock, now) is True
    assert trig.catch_up(clock, now) is False  # only once
    assert trig.next_fire(clock, now) == utc(2026, 11, 30, 5, 1)


def test_trigger_flying_west_after_reset_does_not_reset_twice():
    # Reset ran at 00:01 Nov 29 in New York. Fly west: Denver reads 22:05 Nov
    # 28. When Denver reaches 00:01 Nov 29 the day has already been reset, so
    # it must not reset again (that would wipe a dose taken in between).
    clock, trig = trigger_at(NY, utc(2026, 11, 29, 5, 0))
    assert trig.try_fire(clock, utc(2026, 11, 29, 5, 1)) is True
    clock.update("America/Denver")
    now = utc(2026, 11, 29, 5, 5)
    assert trig.catch_up(clock, now) is False
    denver_reset = trig.next_fire(clock, now)
    assert denver_reset == utc(2026, 11, 29, 7, 1)
    assert trig.try_fire(clock, denver_reset) is False
    assert trig.next_fire(clock, denver_reset) == utc(2026, 11, 30, 7, 1)


def test_trigger_first_zone_report_after_restart_does_not_fire():
    # Restart at 09:00 NY, then the phone's first report arrives with the same
    # zone: today's reset already happened before the restart.
    now = utc(2026, 11, 28, 14, 0)
    clock, trig = trigger_at(NY, now)
    clock.update("America/New_York")
    assert trig.catch_up(clock, now) is False


def test_trigger_started_before_todays_time_fires_today():
    now = utc(2026, 11, 28, 4, 0)  # 23:00 Nov 27 NY
    clock, trig = trigger_at(NY, now)
    assert trig.next_fire(clock, now) == utc(2026, 11, 28, 5, 1)
    assert trig.try_fire(clock, utc(2026, 11, 28, 5, 1)) is True


# --- resolve_scheduled_at -----------------------------------------------------
# A dose's scheduled moment follows the phone's zone until the dose is due, then
# freezes: once it has been due, flying west must not push it back into the
# future (which would stop the reminders until the new local 08:00).

DAY = date(2026, 11, 28)


def test_scheduled_follows_zone_before_due():
    at, frozen = patient_clock.resolve_scheduled_at(
        DAY, 8, 0, DENVER, utc(2026, 11, 28, 12, 0), None  # 05:00 Denver
    )
    assert at == datetime(2026, 11, 28, 8, 0, tzinfo=DENVER)
    assert frozen is None


def test_scheduled_freezes_when_due():
    at, frozen = patient_clock.resolve_scheduled_at(
        DAY, 8, 0, NY, utc(2026, 11, 28, 13, 0), None  # exactly 08:00 NY
    )
    assert at == datetime(2026, 11, 28, 8, 0, tzinfo=NY)
    assert frozen == (DAY, at)


def test_frozen_dose_stays_due_after_flying_west():
    _, frozen = patient_clock.resolve_scheduled_at(
        DAY, 8, 0, NY, utc(2026, 11, 28, 13, 0), None
    )
    # Now in Denver, where it is 06:30: still due at 08:00 New York.
    at, still = patient_clock.resolve_scheduled_at(
        DAY, 8, 0, DENVER, utc(2026, 11, 28, 13, 30), frozen
    )
    assert at == datetime(2026, 11, 28, 8, 0, tzinfo=NY)
    assert still == frozen


def test_flying_east_before_due_makes_the_dose_due():
    # 07:30 in Denver, then the phone reports New York (09:30): the 08:00 dose
    # is now in the past in the patient's zone, so it is due and freezes there.
    at, frozen = patient_clock.resolve_scheduled_at(
        DAY, 8, 0, NY, utc(2026, 11, 28, 14, 30), None
    )
    assert at == datetime(2026, 11, 28, 8, 0, tzinfo=NY)
    assert frozen == (DAY, at)


def test_frozen_from_another_day_is_ignored():
    old = (date(2026, 11, 27), datetime(2026, 11, 27, 8, 0, tzinfo=NY))
    at, frozen = patient_clock.resolve_scheduled_at(
        DAY, 8, 0, NY, utc(2026, 11, 28, 12, 0), old
    )
    assert at == datetime(2026, 11, 28, 8, 0, tzinfo=NY)
    assert frozen is None


def test_clock_reset_returns_to_default_zone():
    clock = patient_clock.PatientClock(NY, last_valid="America/Denver")
    assert clock.reset() is True
    assert clock.tz == NY
    assert clock.reset() is False
