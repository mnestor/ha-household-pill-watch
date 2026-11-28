"""Step 6: pet whereabouts (home / travelling / boarded), caretakers, pet prompt."""

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.household_pill_watch.const import (
    CONF_ALERT_ZONES,
    CONF_CARETAKERS,
    CONF_DELIVERY,
    CONF_PERSON,
    CONF_PHONE_DEVICE,
    CONF_TRAVELS_WITH,
    DOMAIN,
)

from .helpers import add_person, add_phone

WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
CAT_DOSE = {
    "time": "08:00",
    "meds": "Thyroid pill",
    "schedule_type": "weekdays",
    "days": WEEK,
}
CAT_SWITCH = "switch.whiskers_8_00_am_thyroid_pill"
SELECT = "select.whiskers_whereabouts"


def _people(hass: HomeAssistant, mike_zones, sonia_zones) -> None:
    for slug, zones in (("mike", mike_zones), ("sonia", sonia_zones)):
        hass.states.async_set(
            f"person.{slug}",
            "home" if zones else "not_home",
            {"device_trackers": [f"device_tracker.{slug}_iphone"], "in_zones": zones},
        )


async def _setup(
    hass: HomeAssistant,
    freezer,
    caretakers=True,
    patient_type="cat",
    notify="mobile_app_mike_iphone",
) -> MockConfigEntry:
    await hass.config.async_set_time_zone("America/New_York")
    freezer.move_to("2026-11-28 07:59:00-05:00")
    hass.states.async_set("zone.home", "0", {"latitude": 39.13, "longitude": -77.2})
    add_phone(hass, "Mike iPhone", "mike_iphone", "America/Denver")
    add_phone(hass, "Sonia iPhone", "sonia_iphone", "America/New_York")
    add_person(hass, "mike", ["device_tracker.mike_iphone"])
    add_person(hass, "sonia", ["device_tracker.sonia_iphone"])
    _people(hass, ["zone.home"], ["zone.home"])
    options = {
        "doses": [CAT_DOSE],
        "patient_type": patient_type,
        "notify": notify,
        "nag_interval": 10,
        CONF_ALERT_ZONES: ["zone.home"],
        CONF_DELIVERY: "live",
    }
    if caretakers:
        options[CONF_CARETAKERS] = ["person.mike", "person.sonia"]
        options[CONF_TRAVELS_WITH] = "person.mike"
    entry = MockConfigEntry(
        domain=DOMAIN, title="Whiskers", data={"patient": "Whiskers"}, options=options
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _set(hass: HomeAssistant, option: str) -> None:
    await hass.services.async_call(
        "select",
        "select_option",
        {"entity_id": SELECT, "option": option},
        blocking=True,
    )
    await hass.async_block_till_done()


async def _tick(hass: HomeAssistant, freezer, when: str) -> None:
    freezer.move_to(when)
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()


# --- 6a whereabouts -------------------------------------------------------------


async def test_whereabouts_select_defaults_home(hass: HomeAssistant, freezer) -> None:
    await _setup(hass, freezer)
    state = hass.states.get(SELECT)
    assert state.state == "home"
    assert state.attributes["options"] == ["home", "travelling", "boarded"]


async def test_person_patient_has_no_whereabouts(hass: HomeAssistant, freezer) -> None:
    await hass.config.async_set_time_zone("America/New_York")
    phone = add_phone(hass, "Mike iPhone", "mike_iphone")
    add_person(hass, "mike", ["device_tracker.mike_iphone"])
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Mike",
        data={"patient": "Mike"},
        options={
            "doses": [],
            "notify": "x",
            CONF_PERSON: "person.mike",
            CONF_PHONE_DEVICE: phone,
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get("select.mike_whereabouts") is None


async def test_travelling_pet_follows_caretaker_zone(
    hass: HomeAssistant, freezer
) -> None:
    await _setup(hass, freezer)
    assert hass.states.get(CAT_SWITCH).attributes["scheduled_at"].endswith("-05:00")
    await _set(hass, "travelling")  # with Mike, whose phone reports Denver
    assert hass.states.get(CAT_SWITCH).attributes["scheduled_at"].endswith("-07:00")
    await _set(hass, "home")
    assert hass.states.get(CAT_SWITCH).attributes["scheduled_at"].endswith("-05:00")


async def test_boarded_pauses_every_dose_and_alert(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    async_mock_service(hass, "notify", "mobile_app_sonia_iphone")
    await _setup(hass, freezer)
    await _set(hass, "boarded")
    assert hass.states.get(CAT_SWITCH).attributes["paused"] is True
    await _tick(hass, freezer, "2026-11-28 08:00:30-05:00")
    assert sent == []
    assert hass.states.get("binary_sensor.whiskers_needs_attention").state == "off"


async def test_back_from_boarding_asks_for_recount(
    hass: HomeAssistant, freezer
) -> None:
    notes = async_mock_service(hass, "persistent_notification", "create")
    await _setup(hass, freezer)
    await _set(hass, "boarded")
    await _set(hass, "home")
    assert any("Recount" in n.data["title"] for n in notes)


async def test_whereabouts_survives_reload(hass: HomeAssistant, freezer) -> None:
    entry = await _setup(hass, freezer)
    await _set(hass, "boarded")
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get(SELECT).state == "boarded"
    assert hass.states.get(CAT_SWITCH).attributes["paused"] is True


# --- 6b caretakers --------------------------------------------------------------


async def test_pet_nag_goes_to_caretakers_at_home(hass: HomeAssistant, freezer) -> None:
    mike = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    sonia = async_mock_service(hass, "notify", "mobile_app_sonia_iphone")
    await _setup(hass, freezer)
    _people(hass, [], ["zone.home"])  # Mike out, Sonia home
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 08:00:30-05:00")
    assert len(sonia) == 1
    assert sonia[0].data["data"]["push"]["sound"]["critical"] == 1
    assert mike == []


async def test_pet_with_nobody_home_notices_all_then_first_home_nagged(
    hass: HomeAssistant, freezer
) -> None:
    mike = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    sonia = async_mock_service(hass, "notify", "mobile_app_sonia_iphone")
    await _setup(hass, freezer)
    _people(hass, [], [])
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 08:00:30-05:00")
    assert len(mike) == 1 and len(sonia) == 1  # both get the away notice
    freezer.move_to("2026-11-28 09:00:00-05:00")
    _people(hass, ["zone.home"], [])  # Mike gets home first
    await hass.async_block_till_done()
    assert len(mike) == 2 and mike[1].data["data"]["push"]["sound"]["critical"] == 1
    assert len(sonia) == 1


async def test_pet_taken_clears_for_every_caretaker(
    hass: HomeAssistant, freezer
) -> None:
    mike = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    sonia = async_mock_service(hass, "notify", "mobile_app_sonia_iphone")
    await _setup(hass, freezer)
    await _tick(hass, freezer, "2026-11-28 08:00:30-05:00")
    hass.bus.async_fire(
        "mobile_app_notification_action", {"action": f"HPW_TAKEN:{CAT_SWITCH}"}
    )
    await hass.async_block_till_done()
    assert mike[-1].data["message"] == "clear_notification"
    assert sonia[-1].data["message"] == "clear_notification"


async def test_pet_without_caretakers_uses_notify_target(
    hass: HomeAssistant, freezer
) -> None:
    mike = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, caretakers=False)
    await _tick(hass, freezer, "2026-11-28 08:00:30-05:00")
    assert len(mike) == 1


# --- 6c pet travel prompt ---------------------------------------------------------


async def test_everyone_far_away_prompts_pets_with_us_or_boarded(
    hass: HomeAssistant, freezer
) -> None:
    mike = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    async_mock_service(hass, "notify", "mobile_app_sonia_iphone")
    entry = await _setup(hass, freezer)
    for slug in ("mike", "sonia"):
        hass.states.async_set(
            f"device_tracker.{slug}_iphone",
            "not_home",
            {"latitude": 35.687, "longitude": -105.9378},
        )
    _people(hass, [], [])
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 08:00:30-05:00")
    actions = [a["action"] for a in mike[0].data["data"]["actions"]]
    assert f"HPW_PETS_WITH_US:{entry.entry_id}" in actions
    assert f"HPW_PETS_BOARDED:{entry.entry_id}" in actions
    hass.bus.async_fire(
        "mobile_app_notification_action",
        {"action": f"HPW_PETS_BOARDED:{entry.entry_id}"},
    )
    await hass.async_block_till_done()
    assert hass.states.get(SELECT).state == "boarded"


async def test_pet_alerts_name_the_pet(hass: HomeAssistant, freezer) -> None:
    sonia = async_mock_service(hass, "notify", "mobile_app_sonia_iphone")
    async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer)
    _people(hass, [], ["zone.home"])
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 08:00:30-05:00")
    assert sonia[0].data["title"].startswith("💊 Whiskers: ")


async def test_a_person_without_a_login_is_looked_after_by_several_caretakers(
    hass: HomeAssistant, freezer
) -> None:
    """Not only pets: someone with no Home Assistant person of their own."""
    mike = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    sonia = async_mock_service(hass, "notify", "mobile_app_sonia_iphone")
    entry = await _setup(hass, freezer, patient_type="person", notify="")
    _people(hass, [], ["zone.home"])  # Mike out, Sonia home
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 08:00:30-05:00")
    assert len(sonia) == 1 and mike == []
    assert sonia[0].data["title"].startswith("💊 Whiskers: ")

    # Everyone far away: no "with us or boarded?" question about a person.
    for slug in ("mike", "sonia"):
        hass.states.async_set(
            f"device_tracker.{slug}_iphone",
            "not_home",
            {"latitude": 35.687, "longitude": -105.9378},
        )
    _people(hass, [], [])
    await hass.async_block_till_done()
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": CAT_SWITCH}, blocking=True
    )
    await _tick(hass, freezer, "2026-11-28 08:10:30-05:00")
    for call in (*mike, *sonia):
        assert "boarded" not in str(call.data.get("message", ""))
    assert entry.options[CONF_CARETAKERS] == ["person.mike", "person.sonia"]
