"""Alert decisions (step 3): when to nag, send the away notice, mark missed, clear.

alert_logic.py has no Home Assistant imports, so it is loaded in isolation.
"""

import importlib.util
import sys
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

_MODULE = (
    Path(__file__).resolve().parent.parent
    / "custom_components"
    / "household_pill_watch"
    / "alert_logic.py"
)
_spec = importlib.util.spec_from_file_location("alert_logic", _MODULE)
al = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = al
_spec.loader.exec_module(al)

NY = ZoneInfo("America/New_York")
DAY = date(2026, 11, 28)
K = al.Kind


def at(h, m=0, day=DAY):
    return datetime(day.year, day.month, day.day, h, m, tzinfo=NY)


def dose(handled=False, paused=False, sched=at(20), deadline=at(23, 59)):
    return al.DoseAlertInput(
        key="evening",
        scheduled_at=sched,
        deadline_at=deadline,
        handled=handled,
        paused=paused,
    )


HOME = al.Presence(in_zone=True, arrived_at=None)
AWAY = al.Presence(in_zone=False, arrived_at=None)


def run(steps, interval=10):
    """Feed (now, dose, presence) steps through decide, returning the kinds."""
    state = None
    kinds = []
    for now, d, p in steps:
        kind, state = al.decide(d, p, now, interval, state)
        kinds.append(kind)
    return kinds


def test_nothing_before_the_dose_is_due():
    assert run([(at(19, 59), dose(), HOME)]) == [K.NONE]


def test_no_scheduled_time_means_nothing():
    assert run([(at(20), dose(sched=None, deadline=None), HOME)]) == [K.NONE]


def test_at_home_nags_at_due_and_every_interval():
    steps = [(at(20, m), dose(), HOME) for m in (0, 1, 9, 10, 15, 20)]
    assert run(steps) == [K.NAG, K.NONE, K.NONE, K.NAG, K.NONE, K.NAG]


def test_taking_it_clears_the_notification_once():
    steps = [
        (at(20, 0), dose(), HOME),
        (at(20, 3), dose(handled=True), HOME),
        (at(20, 4), dose(handled=True), HOME),
    ]
    assert run(steps) == [K.NAG, K.CLEAR, K.NONE]


def test_handled_before_due_sends_nothing():
    assert run([(at(20, 5), dose(handled=True), HOME)]) == [K.NONE]


def test_paused_dose_never_alerts():
    assert run([(at(20, 5), dose(paused=True), HOME)]) == [K.NONE]


def test_away_gets_one_notice_then_quiet():
    steps = [(at(20, m), dose(), AWAY) for m in (0, 10, 30)]
    assert run(steps) == [K.NOTICE, K.NONE, K.NONE]


def test_arriving_home_starts_the_nag_immediately():
    arrived = al.Presence(in_zone=True, arrived_at=at(21, 7))
    steps = [
        (at(20, 0), dose(), AWAY),
        (at(21, 7), dose(), arrived),
        (at(21, 10), dose(), arrived),
        (at(21, 17), dose(), arrived),
    ]
    assert run(steps) == [K.NOTICE, K.NAG, K.NONE, K.NAG]


def test_arriving_mid_interval_does_not_wait_for_the_old_timer():
    # Nagged at home 20:00, left at 20:02, back at 20:05: nag right away on
    # arrival rather than waiting until 20:10.
    back = al.Presence(in_zone=True, arrived_at=at(20, 5))
    steps = [
        (at(20, 0), dose(), HOME),
        (at(20, 2), dose(), AWAY),
        (at(20, 5), dose(), back),
    ]
    assert run(steps) == [K.NAG, K.NONE, K.NAG]


def test_leaving_home_while_nagging_stops_the_nags():
    steps = [
        (at(20, 0), dose(), HOME),
        (at(20, 10), dose(), AWAY),
        (at(20, 20), dose(), AWAY),
    ]
    # Already alerted in this occurrence, so no separate away notice either.
    assert run(steps) == [K.NAG, K.NONE, K.NONE]


def test_missed_is_announced_once_at_the_deadline():
    steps = [
        (at(20, 0), dose(), HOME),
        (at(23, 59), dose(), HOME),
        (at(23, 59) + timedelta(minutes=5), dose(), HOME),
    ]
    assert run(steps) == [K.NAG, K.MISSED, K.NONE]


def test_missed_also_when_away_the_whole_time():
    steps = [(at(20, 0), dose(), AWAY), (at(23, 59), dose(), AWAY)]
    assert run(steps) == [K.NOTICE, K.MISSED]


def test_handled_after_missed_clears_nothing_extra():
    steps = [
        (at(23, 59), dose(), HOME),
        (at(23, 59) + timedelta(minutes=1), dose(handled=True), HOME),
    ]
    assert run(steps) == [K.MISSED, K.NONE]


def test_new_day_starts_fresh():
    tomorrow = DAY + timedelta(days=1)
    t_dose = dose(sched=at(20, day=tomorrow), deadline=at(23, 59, day=tomorrow))
    steps = [
        (at(20, 0), dose(), HOME),
        (at(20, 0, day=tomorrow), t_dose, HOME),
    ]
    assert run(steps) == [K.NAG, K.NAG]


# --- closest_zone -----------------------------------------------------------------

ZONES = [
    ("Home", 39.1339, -77.2011),
    ("Ocean Tower", 38.3366, -75.0849),
]


def test_closest_zone_picks_nearest():
    # Out to dinner in Rockville: Home is closest.
    assert al.closest_zone(39.0840, -77.1528, ZONES) == "Home"


def test_closest_zone_at_the_beach():
    assert al.closest_zone(38.40, -75.06, ZONES) == "Ocean Tower"


def test_closest_zone_without_location_uses_first_zone():
    assert al.closest_zone(None, None, ZONES) == "Home"


def test_closest_zone_without_zones():
    assert al.closest_zone(39.0, -77.0, []) is None


# --- travel (step 4) ----------------------------------------------------------------


def test_distance_miles_home_to_ocean_city():
    miles = al.distance_miles(39.1339, -77.2011, 38.3366, -75.0849)
    assert 125 < miles < 135


def test_distance_miles_zero():
    assert al.distance_miles(39.0, -77.0, 39.0, -77.0) == 0


def test_in_any_place_inside_radius():
    places = [
        {"name": "Hotel", "latitude": 35.6870, "longitude": -105.9378, "radius": 150}
    ]
    assert al.in_any_place(35.6875, -105.9380, places) == "Hotel"


def test_in_any_place_outside_radius():
    places = [
        {"name": "Hotel", "latitude": 35.6870, "longitude": -105.9378, "radius": 150}
    ]
    assert al.in_any_place(35.70, -105.95, places) is None


def test_in_any_place_without_location():
    assert (
        al.in_any_place(None, None, [{"latitude": 1, "longitude": 1, "radius": 1}])
        is None
    )


def test_prune_places_after_a_day_home():
    places = [{"name": "Hotel", "latitude": 1, "longitude": 1, "radius": 150}]
    assert (
        al.prune_places(places, home_since=at(8), now=at(8) + timedelta(hours=24)) == []
    )


def test_prune_places_keeps_them_while_travelling_or_briefly_home():
    places = [{"name": "Hotel", "latitude": 1, "longitude": 1, "radius": 150}]
    assert al.prune_places(places, home_since=None, now=at(8)) == places
    assert al.prune_places(places, home_since=at(8), now=at(20)) == places


def test_travelling_away_gets_the_travel_prompt_instead_of_the_notice():
    trip = al.Presence(in_zone=False, arrived_at=None, travelling=True)
    assert run([(at(20, 0), dose(), trip), (at(20, 30), dose(), trip)]) == [
        K.TRAVEL,
        K.NONE,
    ]
