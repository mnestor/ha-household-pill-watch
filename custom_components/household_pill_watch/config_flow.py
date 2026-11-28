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

from .patient_clock import phone_devices_for_person
from .pet_runtime import notify_service_for_device
from .const import (
    CONF_CARETAKERS,
    CONF_DOSES,
    CONF_NAG_INTERVAL,
    CONF_NAG_MINUTES,
    CONF_NOTIFY,
    CONF_PATIENT,
    CONF_PERSON,
    CONF_PHONE_DEVICE,
    CONF_PATIENT_TYPE,
    CONF_RESET_TIME,
    CONF_TIME_FORMAT,
    DEFAULT_NAG_INTERVAL,
    DEFAULT_NAG_MINUTES,
    DEFAULT_PATIENT_TYPE,
    DEFAULT_RESET_TIME,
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
        """Ask for the name, the type, and who gets the reminders: the person
        themselves (their own phone), or the caretakers of a pet or of someone
        with no Home Assistant person of their own."""
        errors: dict[str, str] = {}
        if user_input is not None:
            patient = user_input[CONF_PATIENT].strip()
            person = user_input.get(CONF_PERSON)
            if not (
                person or user_input.get(CONF_CARETAKERS) or user_input.get(CONF_NOTIFY)
            ):
                errors["base"] = "nobody_to_remind"
            else:
                await self.async_set_unique_id(patient.lower())
                self._abort_if_unique_id_configured()
                self._user_input = {**user_input, CONF_PATIENT: patient}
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
                vol.Optional(CONF_PERSON): _person_selector(),
                vol.Optional(CONF_CARETAKERS): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="person", multiple=True)
                ),
                vol.Optional(CONF_NOTIFY): _notify_selector(self.hass),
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
        notify = str(user_input.get(CONF_NOTIFY) or "").removeprefix("notify.")
        if phone:
            link = {CONF_PERSON: user_input[CONF_PERSON], CONF_PHONE_DEVICE: phone}
            # A linked person is reminded on their own phone unless told otherwise.
            notify = notify or notify_service_for_device(self.hass, phone) or ""
        elif user_input.get(CONF_CARETAKERS):
            link = {CONF_CARETAKERS: list(user_input[CONF_CARETAKERS])}
        return self.async_create_entry(
            title=patient,
            data={CONF_PATIENT: patient},
            options={
                **link,
                CONF_DOSES: [],
                CONF_PATIENT_TYPE: user_input[CONF_PATIENT_TYPE],
                CONF_NOTIFY: notify,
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
        """Person and phone is all that is set up here; everything else is
        managed in the Pill Watch sidebar panel."""
        return await self.async_step_link()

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
