"""Config and options flow for the Household Pill Watch integration."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import (
    device_registry as dr,
    entity_registry as er,
    selector,
)
from homeassistant.util import slugify

from .patient_clock import phone_devices_for_person
from .const import (
    CONF_DOSES,
    CONF_MEDS,
    CONF_NAG_INTERVAL,
    CONF_NAG_MINUTES,
    CONF_NOTIFY,
    CONF_PATIENT,
    CONF_PERSON,
    CONF_PHONE_DEVICE,
    CONF_PATIENT_TYPE,
    CONF_PAUSE_SWITCHES,
    CONF_PLAN_VIEW,
    CONF_STREAK,
    CONF_RESET_TIME,
    CONF_SKIP_BUTTONS,
    CONF_TIME,
    CONF_TIME_FORMAT,
    DEFAULT_NAG_INTERVAL,
    DEFAULT_NAG_MINUTES,
    DEFAULT_PATIENT_TYPE,
    DEFAULT_RESET_TIME,
    DEFAULT_PAUSE_SWITCHES,
    DEFAULT_STREAK,
    DEFAULT_PLAN_VIEW,
    DEFAULT_SKIP_BUTTONS,
    DEFAULT_TIME_FORMAT,
    DOMAIN,
)


def _notify_selector(hass: HomeAssistant) -> selector.SelectSelector:
    """Dropdown of available notify services (groups + per-device)."""
    services = sorted(hass.services.async_services().get("notify", {}))
    return selector.SelectSelector(
        selector.SelectSelectorConfig(
            options=services,
            mode=selector.SelectSelectorMode.DROPDOWN,
            custom_value=True,
        )
    )


def _type_selector() -> selector.SelectSelector:
    """Dropdown of patient types (drives the patient icon)."""
    return selector.SelectSelector(
        selector.SelectSelectorConfig(
            options=[
                {"value": "person", "label": "Person"},
                {"value": "dog", "label": "Dog"},
                {"value": "cat", "label": "Cat"},
                {"value": "bird", "label": "Bird"},
                {"value": "rabbit", "label": "Rabbit"},
                {"value": "other", "label": "Other"},
            ],
            mode=selector.SelectSelectorMode.DROPDOWN,
        )
    )


def _time_format_selector() -> selector.SelectSelector:
    """12-hour vs 24-hour display for dose times in entity names."""
    return selector.SelectSelector(
        selector.SelectSelectorConfig(
            options=[
                {"value": "12h", "label": "12-hour (2:00 PM)"},
                {"value": "24h", "label": "24-hour (14:00)"},
            ],
            mode=selector.SelectSelectorMode.DROPDOWN,
        )
    )


def _minutes_selector(low: int, high: int) -> selector.NumberSelector:
    """A minutes number box in steps of 5."""
    return selector.NumberSelector(
        selector.NumberSelectorConfig(
            min=low,
            max=high,
            step=5,
            mode=selector.NumberSelectorMode.BOX,
            unit_of_measurement="min",
        )
    )


def _person_selector() -> selector.EntitySelector:
    """Fork: optional link to a Home Assistant person."""
    return selector.EntitySelector(selector.EntitySelectorConfig(domain="person"))


def _person_phones(hass: HomeAssistant, person: str) -> list[str]:
    """Fork: device ids of the person's Mobile App devices, in tracker order."""
    state = hass.states.get(person)
    trackers = state.attributes.get("device_trackers") if state else None
    return phone_devices_for_person(trackers, er.async_get(hass).entities.values())


def _phone_selector(hass: HomeAssistant, devices: list[str]) -> selector.SelectSelector:
    """Fork: dropdown of a person's phones, labelled with their device names."""
    registry = dr.async_get(hass)
    options = []
    for device_id in devices:
        device = registry.async_get(device_id)
        label = (device.name_by_user or device.name) if device else None
        options.append({"value": device_id, "label": label or device_id})
    return selector.SelectSelector(
        selector.SelectSelectorConfig(
            options=options, mode=selector.SelectSelectorMode.DROPDOWN
        )
    )


class MedicationReminderConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Initial flow: one config entry per patient (pet or person)."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Ask for the patient's name, type, and who to notify."""
        errors: dict[str, str] = {}
        if user_input is not None:
            patient = user_input[CONF_PATIENT].strip()
            await self.async_set_unique_id(patient.lower())
            self._abort_if_unique_id_configured()
            self._user_input = {**user_input, CONF_PATIENT: patient}
            person = user_input.get(CONF_PERSON)
            if not person:
                return self._create_patient(None)
            self._phones = _person_phones(self.hass, person)
            if len(self._phones) == 1:
                return self._create_patient(self._phones[0])
            if self._phones:
                return await self.async_step_phone()
            errors["base"] = "no_phone"
        schema = vol.Schema(
            {
                vol.Required(CONF_PATIENT): str,
                vol.Required(
                    CONF_PATIENT_TYPE, default=DEFAULT_PATIENT_TYPE
                ): _type_selector(),
                vol.Required(CONF_NOTIFY): _notify_selector(self.hass),
                vol.Optional(CONF_PERSON): _person_selector(),
            }
        )
        if user_input is not None:
            schema = self.add_suggested_values_to_schema(schema, user_input)
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)

    async def async_step_phone(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Fork: pick which of the person's phones the doses follow."""
        if user_input is not None:
            return self._create_patient(user_input[CONF_PHONE_DEVICE])
        return self.async_show_form(
            step_id="phone",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_PHONE_DEVICE): _phone_selector(
                        self.hass, self._phones
                    )
                }
            ),
        )

    def _create_patient(self, phone: str | None) -> config_entries.ConfigFlowResult:
        """Create the patient entry (upstream's options, plus the fork's link)."""
        user_input = self._user_input
        patient = user_input[CONF_PATIENT]
        link: dict[str, Any] = {}
        if phone:
            link = {CONF_PERSON: user_input[CONF_PERSON], CONF_PHONE_DEVICE: phone}
        return self.async_create_entry(
            title=patient,
            data={CONF_PATIENT: patient},
            options={
                **link,
                CONF_DOSES: [],
                CONF_PATIENT_TYPE: user_input[CONF_PATIENT_TYPE],
                CONF_NOTIFY: str(user_input[CONF_NOTIFY]).removeprefix("notify."),
                CONF_RESET_TIME: DEFAULT_RESET_TIME,
                CONF_NAG_MINUTES: DEFAULT_NAG_MINUTES,
                CONF_NAG_INTERVAL: DEFAULT_NAG_INTERVAL,
                CONF_TIME_FORMAT: DEFAULT_TIME_FORMAT,
            },
        )

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> "MedicationReminderOptionsFlow":
        return MedicationReminderOptionsFlow(config_entry)


class MedicationReminderOptionsFlow(config_entries.OptionsFlow):
    """Add or remove doses, and change reminder settings."""

    def __init__(self, config_entry: config_entries.ConfigEntry) -> None:
        self._entry = config_entry

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """What only an admin sets up. Doses, supplies, medications, alerts and
        pet care are managed in the Pill Watch sidebar panel."""
        return self.async_show_menu(step_id="init", menu_options=["link", "settings"])

    async def async_step_link(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Fork: link (or unlink) the patient to a person and their phone."""
        errors: dict[str, str] = {}
        if user_input is not None:
            person = user_input.get(CONF_PERSON)
            if not person:
                return self._save_link(None, None)
            self._link_person = person
            self._phones = _person_phones(self.hass, person)
            if len(self._phones) == 1:
                return self._save_link(person, self._phones[0])
            if self._phones:
                return await self.async_step_link_phone()
            errors["base"] = "no_phone"
        schema = self.add_suggested_values_to_schema(
            vol.Schema({vol.Optional(CONF_PERSON): _person_selector()}),
            (
                {CONF_PERSON: self._entry.options.get(CONF_PERSON)}
                if user_input is None
                else user_input
            ),
        )
        return self.async_show_form(step_id="link", data_schema=schema, errors=errors)

    async def async_step_link_phone(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Fork: pick which of the person's phones the doses follow."""
        if user_input is not None:
            return self._save_link(self._link_person, user_input[CONF_PHONE_DEVICE])
        schema = self.add_suggested_values_to_schema(
            vol.Schema(
                {
                    vol.Required(CONF_PHONE_DEVICE): _phone_selector(
                        self.hass, self._phones
                    )
                }
            ),
            {CONF_PHONE_DEVICE: self._entry.options.get(CONF_PHONE_DEVICE)},
        )
        return self.async_show_form(step_id="link_phone", data_schema=schema)

    def _save_link(
        self, person: str | None, phone: str | None
    ) -> config_entries.ConfigFlowResult:
        options = {
            k: v
            for k, v in self._entry.options.items()
            if k not in (CONF_PERSON, CONF_PHONE_DEVICE)
        }
        if person and phone:
            options[CONF_PERSON] = person
            options[CONF_PHONE_DEVICE] = phone
        return self.async_create_entry(title="", data=options)

    async def async_step_settings(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Patient type, notify target, reset time, nag window, and time format."""
        if user_input is not None:
            options = dict(self._entry.options)
            options[CONF_PATIENT_TYPE] = user_input[CONF_PATIENT_TYPE]
            options[CONF_NOTIFY] = str(user_input[CONF_NOTIFY]).removeprefix("notify.")
            options[CONF_RESET_TIME] = str(user_input[CONF_RESET_TIME])
            options[CONF_NAG_MINUTES] = int(user_input[CONF_NAG_MINUTES])
            options[CONF_NAG_INTERVAL] = int(user_input[CONF_NAG_INTERVAL])
            options[CONF_TIME_FORMAT] = user_input[CONF_TIME_FORMAT]
            options[CONF_SKIP_BUTTONS] = bool(user_input.get(CONF_SKIP_BUTTONS, False))
            options[CONF_PLAN_VIEW] = bool(user_input.get(CONF_PLAN_VIEW, False))
            options[CONF_PAUSE_SWITCHES] = bool(
                user_input.get(CONF_PAUSE_SWITCHES, False)
            )
            options[CONF_STREAK] = bool(user_input.get(CONF_STREAK, False))
            # Turning the plan view off removes its entities so they do not linger.
            if self._entry.options.get(CONF_PLAN_VIEW) and not options[CONF_PLAN_VIEW]:
                self._prune_plan_entities()
            # Turning pause toggles off removes them (and resumes every dose, since
            # the dose switches ignore a restored paused flag with the option off).
            if (
                self._entry.options.get(CONF_PAUSE_SWITCHES)
                and not options[CONF_PAUSE_SWITCHES]
            ):
                self._prune_pause_entities()
            # Turning the streak off removes its sensor (the history store stays,
            # so re-enabling later resumes from where it left off).
            if self._entry.options.get(CONF_STREAK) and not options[CONF_STREAK]:
                self._prune_streak_entities()
            return self.async_create_entry(title="", data=options)
        opts = self._entry.options
        schema = vol.Schema(
            {
                vol.Required(
                    CONF_PATIENT_TYPE,
                    default=opts.get(CONF_PATIENT_TYPE, DEFAULT_PATIENT_TYPE),
                ): _type_selector(),
                vol.Required(
                    CONF_NOTIFY, default=opts.get(CONF_NOTIFY, "")
                ): _notify_selector(self.hass),
                vol.Required(
                    CONF_TIME_FORMAT,
                    default=opts.get(CONF_TIME_FORMAT, DEFAULT_TIME_FORMAT),
                ): _time_format_selector(),
                vol.Required(
                    CONF_RESET_TIME,
                    default=opts.get(CONF_RESET_TIME, DEFAULT_RESET_TIME),
                ): selector.TimeSelector(),
                vol.Required(
                    CONF_NAG_MINUTES,
                    default=opts.get(CONF_NAG_MINUTES, DEFAULT_NAG_MINUTES),
                ): _minutes_selector(
                    5, 720
                ),  # fork: window up to 12 hours
                vol.Required(
                    CONF_NAG_INTERVAL,
                    default=opts.get(CONF_NAG_INTERVAL, DEFAULT_NAG_INTERVAL),
                ): _minutes_selector(5, 120),
                vol.Optional(
                    CONF_SKIP_BUTTONS,
                    default=bool(opts.get(CONF_SKIP_BUTTONS, DEFAULT_SKIP_BUTTONS)),
                ): selector.BooleanSelector(),
                vol.Optional(
                    CONF_PLAN_VIEW,
                    default=bool(opts.get(CONF_PLAN_VIEW, DEFAULT_PLAN_VIEW)),
                ): selector.BooleanSelector(),
                vol.Optional(
                    CONF_PAUSE_SWITCHES,
                    default=bool(opts.get(CONF_PAUSE_SWITCHES, DEFAULT_PAUSE_SWITCHES)),
                ): selector.BooleanSelector(),
                vol.Optional(
                    CONF_STREAK,
                    default=bool(opts.get(CONF_STREAK, DEFAULT_STREAK)),
                ): selector.BooleanSelector(),
            }
        )
        return self.async_show_form(step_id="settings", data_schema=schema)

    def _prune_streak_entities(self) -> None:
        """Remove the adherence-streak sensor when the option is turned off, so it
        does not linger as unavailable."""
        eid = self._entry.entry_id
        registry = er.async_get(self.hass)
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{eid}_streak")
        if entity_id:
            registry.async_remove(entity_id)

    def _prune_plan_entities(self) -> None:
        """Remove the pill-box plan entities (offset number + plan sensor) when
        the plan view is turned off, so they do not linger as unavailable."""
        eid = self._entry.entry_id
        registry = er.async_get(self.hass)
        for domain, unique_id in (
            ("number", f"{eid}_planoffset"),
            ("sensor", f"{eid}_plan"),
        ):
            entity_id = registry.async_get_entity_id(domain, DOMAIN, unique_id)
            if entity_id:
                registry.async_remove(entity_id)

    def _prune_pause_entities(self) -> None:
        """Remove every dose's pause switch when the pause-switches option is
        turned off, so none linger as unavailable. The dose switches keep their
        state; their paused flag is ignored while the option is off."""
        eid = self._entry.entry_id
        registry = er.async_get(self.hass)
        for dose in self._entry.options.get(CONF_DOSES, []):
            time = str(dose.get(CONF_TIME, ""))[:5]
            meds = str(dose.get(CONF_MEDS, ""))
            slug = slugify(time + "_" + meds)
            entity_id = registry.async_get_entity_id(
                "switch", DOMAIN, f"{eid}_pause_{slug}"
            )
            if entity_id:
                registry.async_remove(entity_id)
