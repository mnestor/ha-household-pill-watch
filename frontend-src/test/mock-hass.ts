// A fake Home Assistant `hass` object: canned websocket replies, and a record
// of every websocket message and service call the panel makes.
export interface Mock {
  hass: any;
  sent: any[];
  services: [string, string, any][];
}

export function mockHass(
  handlers: Record<string, any>,
  states: Record<string, any> = {},
  user = { name: "Sonia", is_admin: false },
): Mock {
  const sent: any[] = [];
  const services: [string, string, any][] = [];
  const hass = {
    user,
    language: "en",
    states,
    config: { time_zone: "America/New_York", components: [] },
    callWS: async (msg: any) => {
      sent.push(msg);
      const h = handlers[msg.type];
      if (h === undefined) throw { code: "unknown_command", message: msg.type };
      const result = typeof h === "function" ? h(msg) : h;
      if (result instanceof Error) throw { code: "invalid_format", message: result.message };
      return result;
    },
    callService: async (domain: string, service: string, data: any) => {
      services.push([domain, service, data]);
    },
  };
  return { hass, sent, services };
}

export const ENTITIES = {
  alerts: "sensor.sonia_alerts",
  local_time: "sensor.sonia_local_time",
  time_zone: "sensor.sonia_time_zone",
  skip_next: "switch.sonia_skip_next_dose",
  alert_to: "select.sonia_alert_to",
  phone: "select.sonia_phone",
  whereabouts: null,
  remind_me_here: "button.sonia_remind_me_here",
  needs_attention: "binary_sensor.sonia_needs_attention",
  dose_switches: ["switch.sonia_8_00_am_vitamin_d"],
  skip_buttons: { "08_00_vitamin_d": "button.sonia_skip_08_00_vitamin_d" },
  refill_buttons: { vitamin_d: "button.sonia_refill_vitamin_d" },
  supplies: { vitamin_d: "number.sonia_vitamin_d_supply" },
  pause_switches: {} as Record<string, string>,
};

export const PATIENT = {
  entry_id: "e-sonia",
  patient: "Sonia",
  patient_type: "person",
  person: "person.sonia",
  caretakers: [],
  entities: ENTITIES,
};

export const DETAIL = {
  ...PATIENT,
  phone_device: "dev1",
  doses: [
    { time: "08:00", meds: "Vitamin D", schedule_type: "weekdays", days: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] },
  ],
  supplies: [
    { supply_med: "Vitamin D", supply_units: 60, supply_per_dose: 1, supply_threshold: 10, supply_refill_to: 60 },
  ],
  medications: [{ med_name: "Vitamin D", strength: "2000 IU" }],
  groups: [] as any[],
  reminder: { time_format: "12h", reset_time: "00:01", nag_minutes: 240, nag_interval: 10 },
  settings: {
    delivery: "shadow", critical: true, travel_miles: 75, alert_zones: ["zone.home"],
    watch_device: null, caretakers: [], travels_with: null,
  },
  setup: {
    patient_type: "person", notify: "mobile_app_sonia_iphone", skip_buttons: false, plan_view: false,
    pause_switches: false, streak: false, time_format: "12h", reset_time: "00:01",
  },
  notify_services: ["mobile_app_sonia_iphone"],
};

export function sonaStates(now = new Date("2026-11-28T14:00:00Z")) {
  return {
    "switch.sonia_8_00_am_vitamin_d": {
      entity_id: "switch.sonia_8_00_am_vitamin_d",
      state: "off",
      attributes: {
        medications: "Vitamin D",
        dose_time: "08:00",
        scheduled_today: true,
        scheduled_at: "2026-11-28T08:00:00-05:00",
        deadline_at: "2026-11-28T12:00:00-05:00",
        missed: false,
        time_format: "12h",
        friendly_name: "Sonia 8:00 AM (Vitamin D)",
      },
    },
    "sensor.sonia_local_time": { state: "09:00", attributes: {} },
    "sensor.sonia_time_zone": { state: "America/New_York", attributes: {} },
    "sensor.sonia_alerts": {
      state: "shadow",
      attributes: {
        in_zone: true, closest_zone: "Home", travelling: false, places: [],
        recent: [{ time: "2026-11-28T08:00:30-05:00", dose: "switch.sonia_8_00_am_vitamin_d", kind: "nag", in_zone: true, zone: "Home" }],
      },
    },
    "switch.sonia_skip_next_dose": { state: "off", attributes: {} },
    "select.sonia_alert_to": { state: "phone", attributes: { options: ["phone"] } },
    "number.sonia_vitamin_d_supply": { state: "42", attributes: { medication: "Vitamin D" } },
    "zone.home": { state: "0", attributes: { friendly_name: "Home" } },
    _now: now.toISOString(),
  } as Record<string, any>;
}
