"""Step 5: Phone / Watch / Both delivery with Wrist Assistant as optional."""

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import issue_registry as ir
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
    CONF_WATCH_DEVICE,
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
SELECT = "select.mike_alert_to"


def _watch(hass: HomeAssistant) -> str:
    wa = MockConfigEntry(domain="wrist_assistant", title="Wrist Assistant")
    wa.add_to_hass(hass)
    return (
        dr.async_get(hass)
        .async_get_or_create(
            config_entry_id=wa.entry_id,
            identifiers={("wrist_assistant", "watch1")},
            name="Mike Watch",
            model="Apple Watch",
        )
        .id
    )


async def _setup(hass: HomeAssistant, freezer, watch: str | None) -> MockConfigEntry:
    await hass.config.async_set_time_zone("America/New_York")
    freezer.move_to("2026-11-28 19:59:00-05:00")
    hass.states.async_set("zone.home", "0", {"latitude": 39.13, "longitude": -77.2})
    phone = add_phone(hass, "Mike iPhone", "mike_iphone")
    add_person(hass, "mike", ["device_tracker.mike_iphone"])
    hass.states.async_set(
        "person.mike",
        "home",
        {"device_trackers": ["device_tracker.mike_iphone"], "in_zones": ["zone.home"]},
    )
    options = {
        "doses": [DOSE],
        "notify": "mobile_app_mike_iphone",
        CONF_PERSON: "person.mike",
        CONF_PHONE_DEVICE: phone,
        CONF_ALERT_ZONES: ["zone.home"],
        CONF_DELIVERY: "live",
    }
    if watch:
        options[CONF_WATCH_DEVICE] = watch
    entry = MockConfigEntry(
        domain=DOMAIN, title="Mike", data={"patient": "Mike"}, options=options
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _due(hass: HomeAssistant, freezer) -> None:
    freezer.move_to("2026-11-28 20:00:30-05:00")
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()


async def _choose(hass: HomeAssistant, option: str) -> None:
    await hass.services.async_call(
        "select",
        "select_option",
        {"entity_id": SELECT, "option": option},
        blocking=True,
    )
    await hass.async_block_till_done()


async def test_without_wrist_assistant_only_phone(hass: HomeAssistant, freezer) -> None:
    await _setup(hass, freezer, watch=None)
    state = hass.states.get(SELECT)
    assert state.state == "phone"
    assert state.attributes["options"] == ["phone"]


async def test_watch_delivery_uses_entity_actions_and_target(
    hass: HomeAssistant, freezer
) -> None:
    phone = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    wrist = async_mock_service(hass, "wrist_assistant", "send_notification")
    watch = _watch(hass)
    entry = await _setup(hass, freezer, watch=watch)
    assert hass.states.get(SELECT).attributes["options"] == ["phone", "watch", "both"]
    await _choose(hass, "watch")
    await _due(hass, freezer)
    assert phone == []
    assert len(wrist) == 1
    data = wrist[0].data
    assert data["target"] == watch  # never all watches
    assert data["priority"] == "time-sensitive"
    entities = [a["entity_id"] for a in data["actions"]]
    assert entities[0] == SWITCH
    assert entities[1].startswith("button.mike_skip_")
    assert entry.entry_id  # entry stays loaded


async def test_both_sends_to_phone_and_watch(hass: HomeAssistant, freezer) -> None:
    phone = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    wrist = async_mock_service(hass, "wrist_assistant", "send_notification")
    await _setup(hass, freezer, watch=_watch(hass))
    await _choose(hass, "both")
    await _due(hass, freezer)
    assert len(phone) == 1 and len(wrist) == 1


async def test_watch_choice_survives_reload(hass: HomeAssistant, freezer) -> None:
    async_mock_service(hass, "wrist_assistant", "send_notification")
    entry = await _setup(hass, freezer, watch=_watch(hass))
    await _choose(hass, "watch")
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get(SELECT).state == "watch"


async def test_missing_wrist_assistant_falls_back_to_phone(
    hass: HomeAssistant, freezer
) -> None:
    phone = async_mock_service(hass, "notify", "mobile_app_mike_iphone")
    # A watch was configured, but the Wrist Assistant service is not there.
    entry = await _setup(hass, freezer, watch="gone-watch-device")
    alerts = hass.data["household_pill_watch_alerts"][entry.entry_id]
    alerts.target = "watch"
    await _due(hass, freezer)
    assert len(phone) == 1
    assert ir.async_get(hass).async_get_issue(
        DOMAIN, f"watch_unavailable_{entry.entry_id}"
    )


async def test_remind_me_here_button(hass: HomeAssistant, freezer) -> None:
    await _setup(hass, freezer, watch=None)
    hass.states.async_set(
        "device_tracker.mike_iphone",
        "not_home",
        {"latitude": 35.687, "longitude": -105.9378},
    )
    await hass.async_block_till_done()
    await hass.services.async_call(
        "button", "press", {"entity_id": "button.mike_remind_me_here"}, blocking=True
    )
    await hass.async_block_till_done()
    assert len(hass.states.get("sensor.mike_alerts").attributes["places"]) == 1


async def test_alerts_step_offers_watch_only_with_wrist_assistant(
    hass: HomeAssistant,
) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN, data={"patient": "Mike"}, options={"doses": [], "notify": "x"}
    )
    entry.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"next_step_id": "alerts"}
    )
    assert CONF_WATCH_DEVICE not in {str(k) for k in result["data_schema"].schema}

    watch = _watch(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"next_step_id": "alerts"}
    )
    assert CONF_WATCH_DEVICE in {str(k) for k in result["data_schema"].schema}
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            "alert_zones": ["zone.home"],
            "delivery": "shadow",
            "critical": True,
            "travel_miles": 75,
            CONF_WATCH_DEVICE: watch,
        },
    )
    assert entry.options[CONF_WATCH_DEVICE] == watch


async def test_phone_select_lists_person_phones_and_switches(
    hass: HomeAssistant, freezer
) -> None:
    entry = await _setup(hass, freezer, watch=None)
    add_phone(hass, "Mike iPad", "mike_ipad")
    hass.states.async_set(
        "person.mike",
        "home",
        {
            "device_trackers": [
                "device_tracker.mike_iphone",
                "device_tracker.mike_ipad",
            ],
            "in_zones": ["zone.home"],
        },
    )
    await hass.async_block_till_done()
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()
    await hass.services.async_call(
        "select",
        "select_option",
        {"entity_id": "select.mike_phone", "option": "Mike iPad"},
        blocking=True,
    )
    await hass.async_block_till_done()
    ipad = next(
        d.id for d in dr.async_get(hass).devices.values() if d.name == "Mike iPad"
    )
    assert entry.options[CONF_PHONE_DEVICE] == ipad
