"""Per-patient alert runtime (step 3): decides with alert_logic, then delivers.

Delivery modes:
- off: nothing is evaluated or sent;
- shadow: decisions are recorded on sensor.<patient>_alerts (and fired as
  household_pill_watch_alert events) but nothing is sent - for comparing with
  an existing setup before switching over;
- live: decisions are sent to the patient's phone (notify.<notify target>),
  with Taken / Skip actions handled here.

Presence comes from the linked person's `in_zones`; a patient with no linked
person is always treated as being in an alert zone (they are always nagged).
"""

from __future__ import annotations

import asyncio
import logging
from collections import deque
from dataclasses import replace
from datetime import datetime, timedelta
from typing import Any

from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import Event, HomeAssistant, State, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.storage import Store
from homeassistant.helpers.event import (
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.util import dt as dt_util

from .alert_logic import (
    DoseAlertInput,
    DoseAlertState,
    Kind,
    Presence,
    closest_zone,
    decide,
    distance_miles,
    in_any_place,
    prune_places,
)
from .const import (
    dose_handled,
    notify_name,
    device_info,
    CONF_ALERT_ZONES,
    CONF_CARETAKERS,
    CONF_CRITICAL,
    CONF_DELIVERY,
    CONF_HIDE_NAMES,
    CONF_NAG_INTERVAL,
    CONF_NAG_MINUTES,
    CONF_NOTIFY,
    CONF_PATIENT,
    CONF_PATIENT_TYPE,
    CONF_PERSON,
    CONF_PHONE_DEVICE,
    CONF_TRAVEL_MILES,
    CONF_WATCH_DEVICE,
    DEFAULT_ALERT_ZONES,
    DEFAULT_PLACE_RADIUS_M,
    DEFAULT_TRAVEL_MILES,
    DEFAULT_CRITICAL,
    DEFAULT_DELIVERY,
    DEFAULT_HIDE_NAMES,
    DEFAULT_NAG_INTERVAL,
    DEFAULT_NAG_MINUTES,
    DEFAULT_PATIENT_TYPE,
    DELIVERY_LIVE,
    DELIVERY_OFF,
    DOMAIN,
    PANEL_URL,
    SERVICE_SKIP_TODAY,
    TARGET_BOTH,
    TARGET_PHONE,
    TARGET_WATCH,
    WHEREABOUTS_BOARDED,
    WHEREABOUTS_HOME,
    WHEREABOUTS_TRAVELLING,
    WRIST_ASSISTANT,
)
from .pet_runtime import caretaker_phone, get_whereabouts, notify_service_for_device

_LOGGER = logging.getLogger(__name__)

DATA_ALERTS = f"{DOMAIN}_alerts"
EVENT_ALERT = f"{DOMAIN}_alert"
ACTION_TAKEN = "HPW_TAKEN:"
ACTION_SKIP = "HPW_SKIP:"
DATA_MEMORY = f"{DOMAIN}_alert_memory"  # entry_id -> what _save() last wrote
ACTION_HERE = "HPW_HERE:"
ACTION_PETS_WITH_US = "HPW_PETS_WITH_US:"
ACTION_PETS_BOARDED = "HPW_PETS_BOARDED:"
_TICK = timedelta(minutes=1)
_RECENT = 20


def _parse(value: Any) -> datetime | None:
    return dt_util.parse_datetime(value) if isinstance(value, str) else None


def _state_to(state: DoseAlertState) -> dict[str, Any]:
    return {
        "day": state.day.isoformat(),
        "alerted": state.alerted,
        "active": state.active,
        "last_nag": state.last_nag.isoformat() if state.last_nag else None,
        "missed_sent": state.missed_sent,
    }


def _state_from(saved: dict[str, Any]) -> DoseAlertState | None:
    day = dt_util.parse_date(str(saved.get("day") or ""))
    if day is None:
        return None
    return DoseAlertState(
        day=day,
        alerted=bool(saved.get("alerted")),
        active=bool(saved.get("active")),
        last_nag=_parse(saved.get("last_nag")),
        missed_sent=bool(saved.get("missed_sent")),
    )


def zone_collection(hass: HomeAssistant) -> Any:
    """The zone integration's storage collection (the Zones settings page).
    Current Home Assistant wraps it in ZoneData; older releases stored it bare."""
    data = hass.data.get("zone")
    return getattr(data, "storage_collection", data)


def place_key(place: dict[str, Any]) -> str:
    return f"{place.get('added')}|{place['latitude']}|{place['longitude']}"


async def _delete_zone(collection: Any, zone_id: str) -> None:
    if zone_id not in collection.data:
        return
    try:
        await collection.async_delete_item(zone_id)
    except Exception:  # noqa: BLE001
        _LOGGER.warning("Could not remove trip-spot zone %s", zone_id, exc_info=True)


async def async_remove_trip_zones(hass: HomeAssistant, saved: dict[str, Any]) -> None:
    """Take a removed patient's trip-spot zones off the map."""
    collection = zone_collection(hass)
    if collection is None:
        return
    for zone_id in (saved.get("zones") or {}).values():
        await _delete_zone(collection, zone_id)


class PatientAlerts:
    """Evaluates and delivers one patient's dose alerts."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        opts = entry.options
        self.hass = hass
        self.entry = entry
        self.patient: str = entry.data[CONF_PATIENT]
        self.delivery: str = opts.get(CONF_DELIVERY, DEFAULT_DELIVERY)
        self.zones: list[str] = list(opts.get(CONF_ALERT_ZONES) or DEFAULT_ALERT_ZONES)
        self.critical: bool = bool(opts.get(CONF_CRITICAL, DEFAULT_CRITICAL))
        self.hide_names: bool = bool(opts.get(CONF_HIDE_NAMES, DEFAULT_HIDE_NAMES))
        self.interval: int = int(opts.get(CONF_NAG_INTERVAL, DEFAULT_NAG_INTERVAL))
        self.window: int = int(opts.get(CONF_NAG_MINUTES, DEFAULT_NAG_MINUTES))
        self.notify: str = notify_name(opts.get(CONF_NOTIFY))
        self.person: str | None = opts.get(CONF_PERSON)
        self.phone: str | None = opts.get(CONF_PHONE_DEVICE)
        # A pet's caretakers (a person-linked patient alerts only themselves).
        self.caretakers: list[str] = (
            [] if self.person else list(opts.get(CONF_CARETAKERS) or [])
        )
        self.travel_miles: float = float(
            opts.get(CONF_TRAVEL_MILES, DEFAULT_TRAVEL_MILES)
        )
        self.is_pet: bool = (
            opts.get(CONF_PATIENT_TYPE, DEFAULT_PATIENT_TYPE) != DEFAULT_PATIENT_TYPE
        )
        self.places: list[dict[str, Any]] = []
        self.watch: str | None = opts.get(CONF_WATCH_DEVICE)
        self.target: str = TARGET_PHONE  # set by the Alert-to select
        self._store = Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.places")
        self._last_zone: tuple[str, float, float] | None = None
        self._home_since: datetime | None = None
        self.recent: deque[dict[str, Any]] = deque(maxlen=_RECENT)
        self.sensor: SensorEntity | None = None
        self._states: dict[str, DoseAlertState | None] = {}
        self._saved_states: dict[str, DoseAlertState | None] = {}
        self._dose_ids: list[str] = []
        self._was_in_zone = True
        self._arrived_at: datetime | None = None
        self._unsubs: list = []
        # place key -> id of the map zone made for it; saved, so a reload or
        # restart neither orphans nor duplicates the zones.
        self._zones: dict[str, str] = {}
        self._zone_lock = asyncio.Lock()

    # --- lifecycle --------------------------------------------------------------

    async def async_load(self) -> None:
        """Bring back what must outlive a reload or restart: the temporary
        places (Remind me here), what has already been sent for each dose, and
        the recent reminders. Without it every save in the panel, which
        reloads the entry, would remind again at once and repeat "Missed".

        A reload reads it from memory, because the file write of a moment ago
        may not have landed yet; a restart reads it from the file."""
        memory = self.hass.data.setdefault(DATA_MEMORY, {})
        data = memory.get(self.entry.entry_id) or await self._store.async_load() or {}
        self.places = list(data.get("places") or [])
        self.recent = deque(data.get("recent") or [], maxlen=_RECENT)
        self._states = {
            dose: _state_from(saved)
            for dose, saved in (data.get("states") or {}).items()
        }
        self._saved_states = dict(self._states)
        self._zones = dict(data.get("zones") or {})
        await self._sync_zones()

    def _save(self) -> None:
        data = {
            "places": self.places,
            "zones": dict(self._zones),
            "recent": list(self.recent),
            "states": {
                dose: _state_to(state)
                for dose, state in self._states.items()
                if state is not None
            },
        }
        self._saved_states = dict(self._states)
        self.hass.data.setdefault(DATA_MEMORY, {})[self.entry.entry_id] = data
        self.hass.async_create_task(self._store.async_save(data))

    # --- map zones for trip spots ------------------------------------------------

    async def _sync_zones(self) -> None:
        """Make the map's zones match the trip spots: one zone per spot, and
        none left over once a spot is forgotten or pruned."""
        collection = zone_collection(self.hass)
        if collection is None:
            return
        async with self._zone_lock:
            wanted = {place_key(p): p for p in self.places}
            before = dict(self._zones)
            for key, zone_id in list(self._zones.items()):
                if key in wanted and zone_id in collection.data:
                    continue
                await _delete_zone(collection, zone_id)
                del self._zones[key]
            for key, place in wanted.items():
                if key in self._zones:
                    continue
                try:
                    item = await collection.async_create_item(
                        {
                            "name": f"{place['name']} ({self.patient})",
                            "latitude": place["latitude"],
                            "longitude": place["longitude"],
                            "radius": place.get("radius", DEFAULT_PLACE_RADIUS_M),
                            "passive": False,
                            "icon": "mdi:map-marker-radius",
                        }
                    )
                except Exception:  # noqa: BLE001
                    _LOGGER.warning(
                        "Could not create trip-spot zone for %s",
                        place.get("name"),
                        exc_info=True,
                    )
                    continue
                self._zones[key] = item["id"]
            if self._zones != before:
                self._save()

    @callback
    def start(self) -> None:
        reg = er.async_get(self.hass)
        self._dose_ids = [
            e.entity_id
            for e in er.async_entries_for_config_entry(reg, self.entry.entry_id)
            if e.domain == "switch"
            and not str(e.unique_id)
            .removeprefix(f"{self.entry.entry_id}_")
            .startswith(("skip_next", "pause_"))
        ]
        self._was_in_zone = self.in_zone()
        self._unsubs.append(async_track_time_interval(self.hass, self._on_tick, _TICK))
        if self._dose_ids:
            self._unsubs.append(
                async_track_state_change_event(
                    self.hass, self._dose_ids, self._on_dose_change
                )
            )
        watched = [self.person] if self.person else []
        tracker = self._phone_tracker_id()
        if tracker:
            watched.append(tracker)
        for person in self.caretakers:
            watched.append(person)
            ctracker = self._tracker_for_device(caretaker_phone(self.hass, person))
            if ctracker:
                watched.append(ctracker)
        if watched:
            self._unsubs.append(
                async_track_state_change_event(
                    self.hass, watched, self._on_person_change
                )
            )
        self._unsubs.append(
            self.hass.bus.async_listen(
                "mobile_app_notification_action", self._on_action
            )
        )
        self._evaluate()

    @callback
    def stop(self) -> None:
        while self._unsubs:
            self._unsubs.pop()()

    # --- presence -----------------------------------------------------------------

    def in_zone(self) -> bool:
        """Is the patient in an alert zone or a saved temporary place?"""
        return self._in_permanent_zone() or self._in_place() is not None

    def _in_place(self) -> str | None:
        lat, lon = self._phone_coords()
        return in_any_place(lat, lon, self.places)

    def _phone_coords(self) -> tuple[float | None, float | None]:
        tracker = self._phone_tracker()
        if tracker is None:
            return None, None
        return tracker.attributes.get("latitude"), tracker.attributes.get("longitude")

    def _zone_coords(self, zone_id: str) -> tuple[str, float, float] | None:
        z = self.hass.states.get(zone_id)
        if z is None:
            return None
        lat, lon = z.attributes.get("latitude"), z.attributes.get("longitude")
        if lat is None or lon is None:
            return None
        name = z.attributes.get("friendly_name") or zone_id.split(".", 1)[-1]
        return name, float(lat), float(lon)

    def _current_zone(self) -> tuple[str, float, float] | None:
        """The permanent alert zone the patient is in, with its coordinates."""
        if not self.person:
            return None
        state = self.hass.states.get(self.person)
        if state is None:
            return None
        for zone_id in self._zones_of(state):
            if zone_id in self.zones:
                return self._zone_coords(zone_id)
        return None

    @staticmethod
    def _zones_of(state: State) -> list[str]:
        """The zones a person is in; from their state alone when the person
        entity does not list them."""
        zones = state.attributes.get("in_zones")
        if zones is None:
            zones = ["zone.home"] if state.state == "home" else []
        return zones

    def _first_zone(self) -> tuple[str, float, float] | None:
        """The first reminder place that has coordinates (normally Home)."""
        return next((c for c in map(self._zone_coords, self.zones) if c), None)

    def miles_from_last_zone(self) -> float | None:
        lat, lon = self._phone_coords()
        last = self._last_zone or self._first_zone()
        if lat is None or lon is None or last is None:
            return None
        return distance_miles(float(lat), float(lon), last[1], last[2])

    def _everyone_far(self) -> bool:
        """A pet at home while every caretaker is beyond the travel distance."""
        if get_whereabouts(self.hass, self.entry.entry_id) != WHEREABOUTS_HOME:
            return False
        home = self._first_zone()
        if home is None:
            return False
        for person in self.caretakers:
            tracker = self._tracker_for_device(caretaker_phone(self.hass, person))
            state = self.hass.states.get(tracker) if tracker else None
            lat = state.attributes.get("latitude") if state else None
            lon = state.attributes.get("longitude") if state else None
            if lat is None or lon is None:
                return False
            if (
                distance_miles(float(lat), float(lon), home[1], home[2])
                <= self.travel_miles
            ):
                return False
        return True

    def last_zone_name(self) -> str:
        last = self._last_zone or self._first_zone()
        return last[0] if last else "home"

    def travelling(self) -> bool:
        if self.in_zone():
            return False
        if self.caretakers:
            # "Is it with you, or boarded?" is a question about a pet.
            return self.is_pet and self._everyone_far()
        miles = self.miles_from_last_zone()
        return miles is not None and miles > self.travel_miles

    def _in_permanent_zone(self) -> bool:
        """In one of the alert zones? A pet is "in zone" when any caretaker is;
        a patient with no person or caretakers always is."""
        if self.person:
            return self._person_in_zone(self.person)
        if self.caretakers:
            return bool(self.caretakers_in_zone())
        return True

    def caretakers_in_zone(self) -> list[str]:
        return [c for c in self.caretakers if self._person_in_zone(c)]

    def _person_in_zone(self, person: str) -> bool:
        """Unknown presence counts as in zone, so a glitch errs toward
        reminding rather than staying silent."""
        state = self.hass.states.get(person)
        if state is None or state.state in ("unknown", "unavailable"):
            return True
        return any(z in self.zones for z in self._zones_of(state))

    def closest_zone_name(self) -> str | None:
        zones = [c for c in map(self._zone_coords, self.zones) if c]
        lat, lon = self._phone_coords()
        return closest_zone(lat, lon, zones) or "home"

    def _phone_tracker_id(self) -> str | None:
        return self._tracker_for_device(self.phone)

    def _tracker_for_device(self, device_id: str | None) -> str | None:
        if not device_id:
            return None
        reg = er.async_get(self.hass)
        for e in er.async_entries_for_device(reg, device_id):
            if e.domain == "device_tracker":
                return e.entity_id
        return None

    def _phone_tracker(self) -> State | None:
        tracker = self._phone_tracker_id()
        return self.hass.states.get(tracker) if tracker else None

    # --- evaluation ---------------------------------------------------------------

    @callback
    def _on_tick(self, _now: datetime) -> None:
        self._evaluate()

    @callback
    def _on_dose_change(self, _event: Event) -> None:
        self._evaluate()

    @callback
    def _on_person_change(self, _event: Event | None = None) -> None:
        now = dt_util.now()
        now_in = self.in_zone()
        if now_in and not self._was_in_zone:
            self._arrived_at = now
        self._was_in_zone = now_in
        current = self._current_zone()
        if current is not None:
            self._last_zone = current
            if self._home_since is None:
                self._home_since = now
        else:
            self._home_since = None
            place = self._in_place()
            if place is not None:
                lat, lon = self._phone_coords()
                self._last_zone = (place, float(lat), float(lon))
        self._evaluate()

    @callback
    def _evaluate(self) -> None:
        if self.delivery == DELIVERY_OFF:
            return
        now = dt_util.now()
        pruned = prune_places(self.places, self._home_since, now)
        if pruned != self.places:
            self.places = pruned
            self._save()
            if self.sensor is not None and self.sensor.hass is not None:
                self.sensor.async_write_ha_state()
            self.hass.async_create_task(self._sync_zones())
        presence = Presence(
            in_zone=self.in_zone(),
            arrived_at=self._arrived_at,
            travelling=self.travelling(),
        )
        for entity_id in self._dose_ids:
            state = self.hass.states.get(entity_id)
            if state is None or state.attributes.get("medications") is None:
                continue
            attrs = state.attributes
            prior = self._states.get(entity_id)
            if attrs.get("auto_mark"):
                # It marks itself at its time: no reminder, notice or "Missed",
                # ever. One still on screen from before the setting comes down.
                if prior is not None and prior.active:
                    self._states[entity_id] = replace(prior, active=False)
                    self._deliver(Kind.CLEAR, state, presence.in_zone)
                continue
            # A dose timed from the previous one ("several a day") has no clock
            # time of its own: it is due at due_at, once the one before is taken.
            due = _parse(attrs.get("scheduled_at")) or _parse(attrs.get("due_at"))
            deadline = _parse(attrs.get("deadline_at"))
            if deadline is None and due is not None:
                deadline = due + timedelta(minutes=self.window)
            dose = DoseAlertInput(
                key=entity_id,
                scheduled_at=due,
                deadline_at=deadline,
                handled=dose_handled(state.state, attrs.get("skipped_today")),
                paused=bool(attrs.get("paused")),
            )
            snoozed = _parse(attrs.get("snooze_until"))
            if snoozed is not None and now < snoozed and not dose.handled:
                # "Remind me later": quiet until then, and off the screen.
                if prior is not None and prior.active:
                    self._states[entity_id] = replace(prior, active=False)
                    self._deliver(Kind.CLEAR, state, presence.in_zone)
                continue
            kind, self._states[entity_id] = decide(
                dose, presence, now, self.interval, prior
            )
            if kind is not Kind.NONE:
                self._deliver(kind, state, presence.in_zone)
        if self._states != self._saved_states:
            self._save()

    @callback
    def _deliver(self, kind: Kind, dose: State, in_zone: bool) -> None:
        zone = self.closest_zone_name()
        record = {
            "time": dt_util.now().isoformat(timespec="seconds"),
            "dose": dose.entity_id,
            "kind": kind.value,
            "in_zone": in_zone,
            "zone": zone,
        }
        self.recent.appendleft(record)
        self.hass.bus.async_fire(
            EVENT_ALERT, {"patient": self.patient, "delivery": self.delivery, **record}
        )
        if self.sensor is not None and self.sensor.hass is not None:
            self.sensor.async_write_ha_state()
        if self.delivery == DELIVERY_LIVE:
            self._send(kind, dose, zone)

    def target_options(self) -> list[str]:
        """Alert-to choices: Watch / Both only once a watch is configured."""
        if self.watch:
            return [TARGET_PHONE, TARGET_WATCH, TARGET_BOTH]
        return [TARGET_PHONE]

    def _watch_ready(self) -> bool:
        return bool(self.watch) and self.hass.services.has_service(
            WRIST_ASSISTANT, "send_notification"
        )

    @callback
    def _send(self, kind: Kind, dose: State, zone: str | None) -> None:
        wants_watch = self.target in (TARGET_WATCH, TARGET_BOTH)
        to_watch = wants_watch and self._watch_ready()
        to_phone = self.target in (TARGET_PHONE, TARGET_BOTH) or (
            wants_watch and not to_watch
        )
        issue = f"watch_unavailable_{self.entry.entry_id}"
        if wants_watch and not to_watch:
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                issue,
                is_fixable=False,
                severity=ir.IssueSeverity.WARNING,
                translation_key="watch_unavailable",
                translation_placeholders={"patient": self.patient},
            )
        elif to_watch:
            ir.async_delete_issue(self.hass, DOMAIN, issue)
        if to_phone:
            message = self._message(kind, dose, zone)
            for service in self._phone_services(kind):
                self.hass.async_create_task(
                    self.hass.services.async_call("notify", service, message)
                )
        if to_watch and not self.caretakers:
            payload = self._watch_message(kind, dose, zone)
            if payload is not None:
                self.hass.async_create_task(
                    self.hass.services.async_call(
                        WRIST_ASSISTANT, "send_notification", payload
                    )
                )

    def _phone_services(self, kind: Kind) -> list[str]:
        """Notify services to use. A pet's nag goes to the caretakers who are in
        an alert zone; its notices, missed and clears go to all of them."""
        if not self.caretakers:
            return [self.notify] if self.notify else []
        people = self.caretakers_in_zone() if kind is Kind.NAG else self.caretakers
        services = []
        for person in people:
            service = notify_service_for_device(
                self.hass, caretaker_phone(self.hass, person)
            )
            if service and service not in services:
                services.append(service)
        return services

    def _entity_by_unique_id(self, domain: str, unique_id: str) -> str | None:
        return er.async_get(self.hass).async_get_entity_id(domain, DOMAIN, unique_id)

    def _watch_message(
        self, kind: Kind, dose: State, zone: str | None
    ) -> dict[str, Any] | None:
        """Wrist Assistant payload. Its buttons act on entities: Taken presses
        the dose switch (off -> on marks it given), Skip the dose's Skip button,
        Remind me here the patient's Remind-me-here button. Always targeted at
        the configured watch, since no target means every paired watch."""
        if kind is Kind.CLEAR:
            return None  # the watch has no clear; Taken/Skip already dismiss it
        phone = self._message(kind, dose, zone)
        reg_entry = er.async_get(self.hass).async_get(dose.entity_id)
        actions: list[dict[str, Any]] = []
        if kind in (Kind.NAG, Kind.NOTICE, Kind.TRAVEL, Kind.MISSED):
            label = "Took it late" if kind is Kind.MISSED else "Taken"
            actions.append(
                {"entity_id": dose.entity_id, "label": label, "icon": "checkmark"}
            )
            if reg_entry is not None:
                base = str(reg_entry.unique_id).removeprefix(f"{self.entry.entry_id}_")
                skip = self._entity_by_unique_id(
                    "button", f"{self.entry.entry_id}_skiptoday_{base}"
                )
                if skip:
                    actions.append(
                        {"entity_id": skip, "label": "Skip", "icon": "forward.end"}
                    )
        if kind is Kind.TRAVEL:
            here = self._entity_by_unique_id(
                "button", f"{self.entry.entry_id}_remind_me_here"
            )
            if here:
                actions.append(
                    {"entity_id": here, "label": "Remind me here", "icon": "mappin"}
                )
        priority = "active" if kind is Kind.NOTICE else "time-sensitive"
        payload: dict[str, Any] = {
            "title": phone["title"],
            "message": phone["message"],
            "target": self.watch,
            "tag": f"hpw_{dose.entity_id}",
            "group": DOMAIN,
            "priority": priority,
            "sound": "default",
        }
        if actions:
            payload["actions"] = actions
        return payload

    def _message(self, kind: Kind, dose: State, zone: str | None) -> dict[str, Any]:
        tag = f"hpw_{dose.entity_id}"
        if kind is Kind.CLEAR:
            return {"message": "clear_notification", "data": {"tag": tag}}
        attrs = dose.attributes
        when = _parse(attrs.get("scheduled_at")) or _parse(attrs.get("due_at"))
        fmt = "%H:%M" if attrs.get("time_format") == "24h" else "%-I:%M %p"
        clock = when.strftime(fmt) if when else str(attrs.get("dose_time", ""))
        meds = attrs.get("medications") or "Your pills"
        # Anyone alerted for somebody else (a pet's caretakers, a notify group)
        # needs to see whose dose it is; a linked person alerts only themselves.
        who = meds if self.person else f"{self.patient}: {meds}"
        head = who
        if self.hide_names:
            # A lock screen others can read: the dose goes by its time.
            label = f"{clock} dose".strip()
            who = f"your {label}" if self.person else f"{self.patient}: {label}"
            head = f"Time for {who}" if self.person else who
        link = f"/{PANEL_URL}?entry={self.entry.entry_id}"
        data: dict[str, Any] = {
            "tag": tag,
            "group": DOMAIN,
            "url": link,  # iOS
            "clickAction": link,  # Android
        }
        actions = [
            {"action": f"{ACTION_TAKEN}{dose.entity_id}", "title": "Taken"},
            {"action": f"{ACTION_SKIP}{dose.entity_id}", "title": "Skip"},
        ]
        if kind is Kind.NAG:
            data["actions"] = actions
            if self.critical:
                data["push"] = {
                    "sound": {"name": "default", "critical": 1, "volume": 1.0},
                    "interruption-level": "critical",
                }
                data.update({"ttl": 0, "priority": "high", "channel": "alarm_stream"})
            else:
                data["push"] = {"interruption-level": "time-sensitive"}
            return {
                "title": f"💊 {head}",
                "message": self._nag_text(clock, when, attrs, fmt),
                "data": data,
            }
        if kind is Kind.TRAVEL and self.caretakers:
            eid = self.entry.entry_id
            data["actions"] = [
                *actions,
                {"action": f"{ACTION_PETS_WITH_US}{eid}", "title": "With us"},
                {"action": f"{ACTION_PETS_BOARDED}{eid}", "title": "Boarded"},
            ]
            data["push"] = {"interruption-level": "time-sensitive"}
            return {
                "title": f"💊 {head}",
                "message": (
                    f"Due at {clock}. Everyone is away: is {self.patient} with "
                    "you, or boarded?"
                ),
                "data": data,
            }
        if kind is Kind.TRAVEL:
            miles = self.miles_from_last_zone() or 0
            data["actions"] = [
                *actions,
                {
                    "action": f"{ACTION_HERE}{self.entry.entry_id}",
                    "title": "Remind me here",
                },
            ]
            data["push"] = {"interruption-level": "time-sensitive"}
            return {
                "title": f"💊 {head}",
                "message": (
                    f"Due at {clock}. You're {miles:.0f} mi from "
                    f"{self.last_zone_name()}. Travelling? Tap Remind me here "
                    "to get alerts at this spot."
                ),
                "data": data,
            }
        if kind is Kind.NOTICE:
            data["actions"] = actions
            data["push"] = {"interruption-level": "active"}
            where = zone or "home"
            return {
                "title": f"💊 {head}",
                "message": f"Due at {clock}. I'll remind you when you're back at {where}.",
                "data": data,
            }
        data["push"] = {"interruption-level": "time-sensitive"}
        data["actions"] = [{**actions[0], "title": "Took it late"}, actions[1]]
        return {
            "title": f"Missed: {who}",
            "message": f"Was due at {clock}.",
            "data": data,
        }

    @staticmethod
    def _nag_text(clock: str, when: datetime | None, attrs: Any, fmt: str) -> str:
        """The first nag says when it was due; repeats say how overdue it is
        and when the reminders stop, so the tenth is not a copy of the first."""
        late = int((dt_util.now() - when).total_seconds() // 60) if when else 0
        if late < 5:
            return f"Due at {clock}."
        hours, minutes = divmod(late, 60)
        overdue = f"{hours} h {minutes} min" if hours else f"{minutes} min"
        text = f"{overdue} overdue (due {clock})."
        deadline = _parse(attrs.get("deadline_at"))
        if deadline is not None:
            text += f" Reminding until {deadline.strftime(fmt)}."
        return text

    # --- notification actions -------------------------------------------------------

    @callback
    def _on_action(self, event: Event) -> None:
        action = str(event.data.get("action") or "")
        if action == f"{ACTION_HERE}{self.entry.entry_id}":
            if self.add_place_here() is None and self.notify:
                # The nag that follows a saved spot is the confirmation; a
                # spot that could not be saved must not fail silently.
                self.hass.async_create_task(
                    self.hass.services.async_call(
                        "notify",
                        self.notify,
                        {
                            "title": "Couldn't save this spot",
                            "message": (
                                "Your phone hasn't reported a location to Home "
                                "Assistant yet. Open the app and try again."
                            ),
                            "data": {"tag": f"hpw_here_{self.entry.entry_id}"},
                        },
                    )
                )
            return
        for prefix, option in (
            (ACTION_PETS_WITH_US, WHEREABOUTS_TRAVELLING),
            (ACTION_PETS_BOARDED, WHEREABOUTS_BOARDED),
        ):
            if action == f"{prefix}{self.entry.entry_id}":
                select = self._entity_by_unique_id(
                    "select", f"{self.entry.entry_id}_whereabouts"
                )
                if select:
                    self.hass.async_create_task(
                        self.hass.services.async_call(
                            "select",
                            "select_option",
                            {"entity_id": select, "option": option},
                            blocking=True,
                        )
                    )
                return
        for prefix in (ACTION_TAKEN, ACTION_SKIP):
            if action.startswith(prefix):
                entity_id = action[len(prefix) :]
                if entity_id not in self._dose_ids:
                    return
                if prefix == ACTION_TAKEN:
                    call = ("switch", "turn_on")
                else:
                    call = (DOMAIN, SERVICE_SKIP_TODAY)
                self.hass.async_create_task(
                    self.hass.services.async_call(
                        *call, {"entity_id": entity_id}, blocking=True
                    )
                )
                return

    @callback
    def add_place_here(self) -> dict[str, Any] | None:
        """Save the phone's current position as a temporary alert place.
        Returns the place, or None when the phone has no known location."""
        lat, lon = self._phone_coords()
        if lat is None or lon is None:
            return None
        place = {
            "name": f"Trip spot {len(self.places) + 1}",
            "latitude": float(lat),
            "longitude": float(lon),
            "radius": DEFAULT_PLACE_RADIUS_M,
            "added": dt_util.now().isoformat(timespec="seconds"),
        }
        self.places.append(place)
        self._places_changed()
        return place

    @callback
    def remove_place(self, index: int) -> bool:
        """Forget one temporary alert place; False if there is no such place."""
        if not 0 <= index < len(self.places):
            return False
        self.places = [p for i, p in enumerate(self.places) if i != index]
        self._places_changed()
        return True

    def _places_changed(self) -> None:
        self._save()
        self._on_person_change()
        if self.sensor is not None and self.sensor.hass is not None:
            self.sensor.async_write_ha_state()
        self.hass.async_create_task(self._sync_zones())


class PatientAlertsSensor(SensorEntity):
    """State = delivery mode; attributes = presence and recent decisions."""

    _attr_should_poll = False
    _attr_has_entity_name = True
    _attr_icon = "mdi:bell-ring-outline"

    def __init__(self, entry: ConfigEntry, alerts: PatientAlerts) -> None:
        self._alerts = alerts
        self._attr_name = "Alerts"
        self._attr_unique_id = f"{entry.entry_id}_alerts"
        self._attr_device_info = device_info(entry.entry_id, alerts.patient)

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self._alerts.sensor = self

    async def async_will_remove_from_hass(self) -> None:
        self._alerts.sensor = None

    @property
    def native_value(self) -> str:
        return self._alerts.delivery

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "in_zone": self._alerts.in_zone(),
            "closest_zone": self._alerts.closest_zone_name(),
            "alert_zones": self._alerts.zones,
            "critical": self._alerts.critical,
            "recent": list(self._alerts.recent),
            "travelling": self._alerts.travelling(),
            "miles_from_last_zone": (
                round(m)
                if (m := self._alerts.miles_from_last_zone()) is not None
                else None
            ),
            "places": self._alerts.places,
        }
