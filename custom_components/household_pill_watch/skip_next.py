"""Skip-next switch (fork feature): skip the patient's next dose that is not yet due.

On: picks the target (later today, else the first dose tomorrow; see
dose_logic.pick_skip_target). A target today is skipped straight away with the
dose's own skip_today; a target tomorrow is skipped right after the daily reset.
It turns itself off once the target's time has passed, and turning it off before
then cancels the skip. A dose that is already due is not a target: that one is
skipped from its own notification / Skip button.
"""

from __future__ import annotations

from datetime import date, timedelta
from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import callback
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.restore_state import RestoreEntity

from .clock_runtime import entity_now
from .const import DEFAULT_RESET_TIME, DOMAIN, med_day
from .dose_logic import pick_skip_target

_REFRESH = timedelta(minutes=1)


class SkipNextSwitch(SwitchEntity, RestoreEntity):
    """on = the patient's next dose will be skipped."""

    _attr_should_poll = False
    _attr_has_entity_name = True
    _attr_icon = "mdi:debug-step-over"

    def __init__(self, entry: ConfigEntry, patient: str, doses: list) -> None:
        self._doses = doses
        self._target: tuple[str, date] | None = None
        self._attr_name = "Skip next dose"
        self._attr_unique_id = f"{entry.entry_id}_skip_next"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, entry.entry_id)},
            "name": patient,
            "manufacturer": "Household Pill Watch",
        }

    # --- helpers ----------------------------------------------------------------

    def _today(self) -> date:
        """The current medication day (bounded by the patient's reset time)."""
        reset = (
            getattr(self._doses[0], "_reset_time", None) if self._doses else None
        ) or DEFAULT_RESET_TIME
        return med_day(entity_now(self), reset)

    def _dose(self, key: str | None):
        return next(
            (d for d in self._doses if getattr(d, "_attr_unique_id", None) == key),
            None,
        )

    def _write(self) -> None:
        if getattr(self, "hass", None) is not None and getattr(self, "entity_id", None):
            self.async_write_ha_state()

    # --- state --------------------------------------------------------------------

    @property
    def is_on(self) -> bool:
        return self._target is not None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        dose = self._dose(self._target[0]) if self._target else None
        return {
            "target_key": self._target[0] if self._target else None,
            "target_date": self._target[1].isoformat() if self._target else None,
            "target_dose_time": getattr(dose, "_time", None),
            "target_medications": getattr(dose, "_meds", None),
        }

    def _restore(self, attrs: dict[str, Any]) -> None:
        key = attrs.get("target_key")
        try:
            day = date.fromisoformat(str(attrs.get("target_date")))
        except (TypeError, ValueError):
            return
        if key and self._dose(key) is not None and day >= self._today():
            self._target = (key, day)

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        if last is not None and last.state == "on":
            self._restore(dict(last.attributes))
        self.async_on_remove(
            async_track_time_interval(self.hass, self.refresh, _REFRESH)
        )
        # A target for today restored after a restart may still need applying.
        await self.async_apply_pending()

    # --- actions ------------------------------------------------------------------

    async def async_turn_on(self, **kwargs: Any) -> None:
        today = self._today()
        slots = [s for d in self._doses if (s := d.skip_slot(today)) is not None]
        self._target = pick_skip_target(slots, entity_now(self), today)
        await self.async_apply_pending()
        self._write()

    async def async_turn_off(self, **kwargs: Any) -> None:
        if self._target is not None and self._target[1] == self._today():
            dose = self._dose(self._target[0])
            when = dose._scheduled_dt() if dose is not None else None
            if dose is not None and when is not None and entity_now(self) < when:
                await dose.async_unskip_today()  # cancelled before it was due
        self._target = None
        self._write()

    async def async_apply_pending(self) -> None:
        """Skip the target if its day has come (called on, after reset, on start)."""
        if self._target is None or self._target[1] != self._today():
            return
        dose = self._dose(self._target[0])
        if dose is not None and not dose._skipped_today and not dose._attr_is_on:
            await dose.async_skip_today()

    @callback
    def refresh(self, *_args: Any) -> None:
        """Turn off once the target's time has passed (the skip itself stands)."""
        if self._target is None:
            return
        today = self._today()
        key, day = self._target
        dose = self._dose(key)
        if dose is None or day < today:
            self._target = None
        elif day == today:
            when = dose._scheduled_dt()
            if when is None or entity_now(self) >= when:
                self._target = None
        if self._target is None:
            self._write()
