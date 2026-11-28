"""Step 4 travel mode in a real HA: travel prompt, Remind me here, saved places."""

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
    CONF_TRAVEL_MILES,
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
HOME = (39.1339, -77.2011)
SANTA_FE = (35.6870, -105.9378)
ROCKVILLE = (39.0840, -77.1528)


def _where(hass: HomeAssistant, latlon, zones: list[str]) -> None:
    hass.states.async_set(
        "device_tracker.mike_iphone",
        "home" if zones else "not_home",
        {"latitude": latlon[0], "longitude": latlon[1], "gps_accuracy": 10},
    )
    hass.states.async_set(
        "person.mike",
        "home" if zones else "not_home",
        {"device_trackers": ["device_tracker.mike_iphone"], "in_zones": zones},
    )


async def _setup(hass: HomeAssistant, freezer, miles: int = 75) -> MockConfigEntry:
    await hass.config.async_set_time_zone("America/New_York")
    freezer.move_to("2026-11-28 19:59:00-05:00")
    hass.states.async_set(
        "zone.home",
        "0",
        {"latitude": HOME[0], "longitude": HOME[1], "friendly_name": "Home"},
    )
    phone = add_phone(hass, "Mike iPhone", "mike_iphone")
    add_person(hass, "mike", ["device_tracker.mike_iphone"])
    _where(hass, HOME, ["zone.home"])
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Mike",
        data={"patient": "Mike"},
        options={
            "doses": [DOSE],
            "notify": "mobile_app_mike_iphone",
            "nag_interval": 10,
            CONF_PERSON: "person.mike",
            CONF_PHONE_DEVICE: phone,
            CONF_ALERT_ZONES: ["zone.home"],
            CONF_DELIVERY: "live",
            CONF_TRAVEL_MILES: miles,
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


async def test_far_from_home_gets_travel_prompt(hass: HomeAssistant, freezer) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    entry = await _setup(hass, freezer)
    _where(hass, SANTA_FE, [])
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    assert len(sent) == 1
    msg = sent[0].data
    assert "Travelling?" in msg["message"]
    assert "mi from Home" in msg["message"]
    actions = [a["action"] for a in msg["data"]["actions"]]
    assert actions[-1] == f"HPW_HERE:{entry.entry_id}"
    assert hass.states.get("sensor.mike_alerts").attributes["travelling"] is True


async def test_dinner_nearby_gets_plain_notice(hass: HomeAssistant, freezer) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer)
    _where(hass, ROCKVILLE, [])
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    assert "back at Home" in sent[0].data["message"]
    assert "Travelling?" not in sent[0].data["message"]


async def test_travel_distance_setting(hass: HomeAssistant, freezer) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    await _setup(hass, freezer, miles=5000)
    _where(hass, SANTA_FE, [])
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    assert "Travelling?" not in sent[0].data["message"]


async def test_remind_me_here_saves_place_and_nags(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    entry = await _setup(hass, freezer)
    _where(hass, SANTA_FE, [])
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    hass.bus.async_fire(
        "mobile_app_notification_action", {"action": f"HPW_HERE:{entry.entry_id}"}
    )
    await hass.async_block_till_done()
    attrs = hass.states.get("sensor.mike_alerts").attributes
    assert len(attrs["places"]) == 1
    assert attrs["in_zone"] is True
    assert sent[-1].data["data"]["push"]["sound"]["critical"] == 1  # nag now


async def test_saved_place_survives_reload_and_counts_as_arrival(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    entry = await _setup(hass, freezer)
    _where(hass, SANTA_FE, [])
    await hass.async_block_till_done()
    hass.bus.async_fire(
        "mobile_app_notification_action", {"action": f"HPW_HERE:{entry.entry_id}"}
    )
    await hass.async_block_till_done()
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert len(hass.states.get("sensor.mike_alerts").attributes["places"]) == 1

    # Out for the day, then back at the hotel after the dose came due.
    _where(hass, (35.70, -105.95), [])
    await hass.async_block_till_done()
    await _tick(hass, freezer, "2026-11-28 20:00:30-05:00")
    count = len(sent)
    freezer.move_to("2026-11-28 20:40:00-05:00")
    _where(hass, SANTA_FE, [])
    await hass.async_block_till_done()
    assert len(sent) == count + 1
    assert sent[-1].data["data"]["push"]["sound"]["critical"] == 1


async def test_place_add_and_remove_over_websocket(
    hass: HomeAssistant, freezer, hass_ws_client
) -> None:
    ws = await hass_ws_client(hass)  # before the clock is frozen: the token is dated
    entry = await _setup(hass, freezer)
    _where(hass, SANTA_FE, [])
    await hass.async_block_till_done()
    await ws.send_json(
        {"id": 1, "type": f"{DOMAIN}/place/add", "entry_id": entry.entry_id}
    )
    msg = await ws.receive_json()
    assert msg["success"], msg
    assert msg["result"]["place"]["name"] == "Trip spot 1"
    assert len(hass.states.get("sensor.mike_alerts").attributes["places"]) == 1
    await ws.send_json(
        {
            "id": 2,
            "type": f"{DOMAIN}/place/remove",
            "entry_id": entry.entry_id,
            "index": 0,
        }
    )
    msg = await ws.receive_json()
    assert msg["success"], msg
    attrs = hass.states.get("sensor.mike_alerts").attributes
    assert attrs["places"] == []
    assert attrs["in_zone"] is False


async def test_remind_me_here_without_a_location_tells_the_phone(
    hass: HomeAssistant, freezer
) -> None:
    sent = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    entry = await _setup(hass, freezer)
    hass.states.async_set("device_tracker.mike_iphone", "not_home", {})
    await hass.async_block_till_done()
    hass.bus.async_fire(
        "mobile_app_notification_action", {"action": f"HPW_HERE:{entry.entry_id}"}
    )
    await hass.async_block_till_done()
    assert hass.states.get("sensor.mike_alerts").attributes["places"] == []
    assert "location" in sent[-1].data["message"]
