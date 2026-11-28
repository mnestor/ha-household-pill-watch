"""Each dose says when it is next due, for the Schedule tab."""

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.household_pill_watch.const import DOMAIN

WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]


async def test_doses_say_when_they_are_next_due(
    hass: HomeAssistant, freezer, hass_ws_client
) -> None:
    await hass.config.async_set_time_zone("America/New_York")
    ws = await hass_ws_client(hass)  # before the clock is frozen: the token is dated
    freezer.move_to("2026-11-28 10:00:00-05:00")  # a Saturday morning
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Pat",
        data={"patient": "Pat"},
        options={
            "doses": [
                {
                    "time": "08:00",
                    "meds": "Weekday pill",
                    "schedule_type": "weekdays",
                    "days": WEEK[:5],
                },
                {
                    "time": "20:00",
                    "meds": "Evening pill",
                    "schedule_type": "weekdays",
                    "days": WEEK,
                },
            ],
            "notify": "x",
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    weekday = hass.states.get("switch.pat_8_00_am_weekday_pill").attributes
    assert weekday["next_due_date"] == "2026-11-30"  # Monday
    assert weekday["next_due_in_days"] == 2
    evening = "switch.pat_8_00_pm_evening_pill"
    assert hass.states.get(evening).attributes["next_due_in_days"] == 0
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": evening}, blocking=True
    )
    await hass.async_block_till_done()
    attrs = hass.states.get(evening).attributes
    assert attrs["next_due_in_days"] == 1 and attrs["next_due_date"] == "2026-11-29"

    # The panel finds a dose's switch by the dose's id.
    await ws.send_json(
        {"id": 1, "type": f"{DOMAIN}/patient", "entry_id": entry.entry_id}
    )
    detail = (await ws.receive_json())["result"]
    by_dose = detail["entities"]["by_dose"]
    assert by_dose[detail["doses"][1]["id"]] == evening
