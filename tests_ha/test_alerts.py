"""Step 3 alert runtime in a real HA: shadow records, live sends, actions act."""

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.household_pill_watch.const import (
    CONF_ALERT_ZONES,
    CONF_DELIVERY,
    CONF_PERSON,
    CONF_PHONE_DEVICE,
    DOMAIN,
)

from .helpers import add_person, add_phone

WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
DOSE = {
    "time": "20:00",
    "meds": "Evening pills",
    "schedule_type": "weekdays",
    "days": WEEK,
}
SWITCH = "switch.mike_8_00_pm_evening_pills"


def _person(hass: HomeAssistant, zones: list[str]) -> None:
    hass.states.async_set(
        "person.mike",
        "home" if "zone.home" in zones else "not_home",
        {"device_trackers": ["device_tracker.mike_iphone"], "in_zones": zones},
    )


async def _setup(hass: HomeAssistant, freezer, delivery: str) -> MockConfigEntry:
    await hass.config.async_set_time_zone("America/New_York")
    freezer.move_to("2026-11-28 19:59:00-05:00")
    hass.states.async_set(
        "zone.home",
        "0",
        {"latitude": 39.13, "longitude": -77.20, "friendly_name": "Home"},
    )
    phone = add_phone(hass, "Mike iPhone", "mike_iphone")
    add_person(hass, "mike", ["device_tracker.mike_iphone"])
    _person(hass, ["zone.home"])
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Mike",
        data={"patient": "Mike"},
        options={
            "doses": [DOSE],
            "notify": "mobile_app_mike_iphone",
            "nag_interval": 10,
            "nag_minutes": 240,
            CONF_PERSON: "person.mike",
            CONF_PHONE_DEVICE: phone,
            CONF_ALERT_ZONES: ["zone.home"],
            CONF_DELIVERY: delivery,
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _tick(hass: HomeAssistant, freezer, when: str) -> None:
    freezer.move_to(when)
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()


async def test_shadow_records_but_sends_nothing(hass: HomeAssistant, freezer) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, "shadow")
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    assert sent == []
    state = hass.states.get("sensor.mike_alerts")
    assert state.state == "shadow"
    kinds = [d["kind"] for d in state.attributes["recent"]]
    assert kinds == ["nag"]
    assert state.attributes["in_zone"] is True


async def test_live_nags_at_home_with_critical_and_actions(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, "live")
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    assert len(sent) == 1
    data = sent[0].data
    assert "Evening pills" in data["title"]
    assert data["data"]["push"]["sound"]["critical"] == 1
    actions = [a["action"] for a in data["data"]["actions"]]
    assert actions == [f"HPW_TAKEN:{SWITCH}", f"HPW_SKIP:{SWITCH}"]
    # Repeats after the 10 minute interval, not before.
    await _tick(hass, freezer, "2026-11-28 20:05:30-05:00")
    assert len(sent) == 1
    await _tick(hass, freezer, "2026-11-28 20:10:30-05:00")
    assert len(sent) == 2


async def test_live_away_notice_then_nag_on_arrival(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, "live")
    _person(hass, [])  # out to dinner
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    assert len(sent) == 1
    notice = sent[0].data
    assert "Home" in notice["message"]  # "I'll remind you when you're back at Home"
    assert "critical" not in notice["data"]["push"].get("sound", {})
    await _tick(hass, freezer, "2026-11-28 20:30:30-05:00")
    assert len(sent) == 1  # quiet while away

    freezer.move_to("2026-11-28 21:07:00-05:00")
    _person(hass, ["zone.home"])  # home again
    await hass.async_block_till_done()
    assert len(sent) == 2
    assert sent[1].data["data"]["push"]["sound"]["critical"] == 1


async def test_taken_action_marks_given_and_clears(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, "live")
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    hass.bus.async_fire(
        "mobile_app_notification_action", {"action": f"HPW_TAKEN:{SWITCH}"}
    )
    await hass.async_block_till_done()
    assert hass.states.get(SWITCH).state == "on"
    assert sent[-1].data["message"] == "clear_notification"


async def test_skip_action_skips(hass: HomeAssistant, freezer) -> None:
    async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, "live")
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    hass.bus.async_fire(
        "mobile_app_notification_action", {"action": f"HPW_SKIP:{SWITCH}"}
    )
    await hass.async_block_till_done()
    assert hass.states.get(SWITCH).attributes["skipped_today"] is True


@pytest.mark.parametrize("delivery", ["off"])
async def test_off_sends_and_records_nothing(
    hass: HomeAssistant, freezer, delivery: str
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, delivery)
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    assert sent == []
    assert hass.states.get("sensor.mike_alerts").attributes["recent"] == []


async def test_missed_after_deadline(hass: HomeAssistant, freezer) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, "live")
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    await _tick(hass, freezer, "2026-11-29 00:00:30-05:00")
    assert any("Missed" in c.data["title"] for c in sent)


async def test_repeat_nag_says_how_overdue_and_until_when(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, "live")
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    assert sent[0].data["message"] == "Due at 8:00 PM."
    await _tick(hass, freezer, "2026-11-28 20:40:30-05:00")
    assert sent[-1].data["message"] == (
        "40 min overdue (due 8:00 PM). Reminding until 12:00 AM."
    )
    await _tick(hass, freezer, "2026-11-28 21:20:30-05:00")
    assert sent[-1].data["message"].startswith("1 h 20 min overdue")


async def test_missed_notification_can_be_answered(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, "live")
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    await _tick(hass, freezer, "2026-11-29 00:00:30-05:00")
    missed = next(c for c in sent if "Missed" in c.data["title"])
    actions = {a["title"]: a["action"] for a in missed.data["data"]["actions"]}
    assert actions == {
        "Took it late": f"HPW_TAKEN:{SWITCH}",
        "Skip": f"HPW_SKIP:{SWITCH}",
    }
    hass.bus.async_fire(
        "mobile_app_notification_action", {"action": f"HPW_TAKEN:{SWITCH}"}
    )
    await hass.async_block_till_done()
    assert hass.states.get(SWITCH).state == "on"


async def test_unskip_today_service_undoes_a_skip(hass: HomeAssistant, freezer) -> None:
    await _setup(hass, freezer, "shadow")
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    await hass.services.async_call(
        DOMAIN, "skip_today", {"entity_id": SWITCH}, blocking=True
    )
    assert hass.states.get(SWITCH).attributes["skipped_today"] is True
    await hass.services.async_call(
        DOMAIN, "unskip_today", {"entity_id": SWITCH}, blocking=True
    )
    await hass.async_block_till_done()
    state = hass.states.get(SWITCH)
    assert state.attributes["skipped_today"] is False
    assert state.state == "off"


async def test_notification_opens_that_person_in_the_panel(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    entry = await _setup(hass, freezer, "live")
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    link = f"/household-pill-watch?entry={entry.entry_id}"
    assert sent[0].data["data"]["url"] == link
    assert sent[0].data["data"]["clickAction"] == link


async def test_a_dose_timed_from_the_previous_one_is_reminded_too(
    hass: HomeAssistant, freezer
) -> None:
    """ "Several a day, timed from the last": the later doses have no clock time
    of their own, only a due time worked out from when the one before was taken."""
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await hass.config.async_set_time_zone("America/New_York")
    freezer.move_to("2026-11-28 07:59:00-05:00")
    hass.states.async_set(
        "zone.home",
        "0",
        {"latitude": 39.13, "longitude": -77.20, "friendly_name": "Home"},
    )
    phone = add_phone(hass, "Mike iPhone", "mike_iphone")
    add_person(hass, "mike", ["device_tracker.mike_iphone"])
    _person(hass, ["zone.home"])
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Mike",
        data={"patient": "Mike"},
        options={
            "doses": [
                {
                    "time": "08:00",
                    "meds": "Antibiotic",
                    "schedule_type": "relative",
                    "relative_count": 2,
                    "relative_offset_hours": 4,
                    "days": WEEK,
                }
            ],
            "notify": "mobile_app_mike_iphone",
            "nag_interval": 10,
            "nag_minutes": 240,
            CONF_PERSON: "person.mike",
            CONF_PHONE_DEVICE: phone,
            CONF_ALERT_ZONES: ["zone.home"],
            CONF_DELIVERY: "live",
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    doses = [
        s
        for s in hass.states.async_all("switch")
        if s.attributes.get("medications") == "Antibiotic"
    ]
    first = next(s.entity_id for s in doses if s.attributes.get("scheduled_at"))
    second = next(s.entity_id for s in doses if s.entity_id != first)
    await _tick(hass, freezer, "2026-11-28 08:00:30-05:00")
    assert len(sent) == 1  # the first dose, at its clock time
    freezer.move_to("2026-11-28 08:05:00-05:00")
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": first}, blocking=True
    )
    await hass.async_block_till_done()
    sent.clear()
    await _tick(hass, freezer, "2026-11-28 12:00:30-05:00")
    assert [c for c in sent if c.data.get("message") != "clear_notification"] == []
    await _tick(hass, freezer, "2026-11-28 12:05:30-05:00")
    nags = [c for c in sent if c.data.get("message") != "clear_notification"]
    assert len(nags) == 1, "the second dose is due four hours after the first"
    assert f"HPW_TAKEN:{second}" in [
        a["action"] for a in nags[0].data["data"]["actions"]
    ]
    assert "12:05 PM" in nags[0].data["message"]


def _nags(sent):
    return [c for c in sent if c.data.get("message") != "clear_notification"]


async def test_a_save_or_restart_does_not_remind_again_or_repeat_missed(
    hass: HomeAssistant, freezer
) -> None:
    """Every save in the panel reloads the entry. What has already been sent
    must be remembered across that, or each edit rings the phone again."""
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    entry = await _setup(hass, freezer, "live")
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    assert len(_nags(sent)) == 1
    freezer.move_to("2026-11-28 20:02:00-05:00")
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 20:03:30-05:00")
    assert len(_nags(sent)) == 1, "reloading must not remind again before the interval"
    recent = hass.states.get("sensor.mike_alerts").attributes["recent"]
    assert [r["kind"] for r in recent] == ["nag"]  # the history survives too
    await _tick(hass, freezer, "2026-11-28 20:10:30-05:00")
    assert len(_nags(sent)) == 2  # the normal repeat still comes

    await _tick(hass, freezer, "2026-11-29 00:00:30-05:00")
    missed = [c for c in sent if "Missed" in str(c.data.get("title"))]
    assert len(missed) == 1
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-29 00:00:50-05:00")
    missed = [c for c in sent if "Missed" in str(c.data.get("title"))]
    assert len(missed) == 1, "Missed is said once"


async def test_snooze_quiets_the_reminder_until_it_ends(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, "live")
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    assert len(_nags(sent)) == 1
    freezer.move_to("2026-11-28 20:01:00-05:00")
    await hass.services.async_call(
        DOMAIN, "snooze", {"entity_id": SWITCH, "minutes": 30}, blocking=True
    )
    await hass.async_block_till_done()
    assert sent[-1].data["message"] == "clear_notification"  # it leaves the screen
    await _tick(hass, freezer, "2026-11-28 20:10:30-05:00")
    await _tick(hass, freezer, "2026-11-28 20:30:30-05:00")
    assert len(_nags(sent)) == 1, "quiet while snoozed"
    await _tick(hass, freezer, "2026-11-28 20:31:30-05:00")
    assert len(_nags(sent)) == 2, "and back once the snooze ends"


async def test_reminders_can_leave_the_medication_names_out(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    entry = await _setup(hass, freezer, "live")
    hass.config_entries.async_update_entry(
        entry, options={**entry.options, "hide_names": True}
    )
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    assert len(sent) == 1
    shown = f"{sent[0].data['title']} {sent[0].data['message']}"
    assert "Evening pills" not in shown
    assert sent[0].data["title"] == "💊 Time for your 8:00 PM dose"
    # Missed says which dose by its time, still without the names.
    await _tick(hass, freezer, "2026-11-29 00:00:30-05:00")
    missed = sent[-1].data
    assert missed["title"] == "Missed: your 8:00 PM dose"
    assert "Evening pills" not in missed["message"]
