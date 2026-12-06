// Words and fixed choices of the Pill Watch panel: field labels, the one-line
// help under a field, and the option lists. Voice rules are in DESIGN.md.

export const LABELS: Record<string, string> = {
  time: "Time",
  meds: "Medications",
  med_name: "Medication name",
  name: "Group name",
  schedule_type: "Repeats",
  days: "Days",
  interval_days: "Every N days",
  cycle_on: "Days on",
  cycle_off: "Days off",
  month_days: "Days of the month",
  relative_count: "Doses per day",
  relative_offset_hours: "Hours between doses",
  min_interval_hours: "At least this many hours apart (0 = no limit)",
  max_per_day: "At most this many a day (0 = no limit)",
  anchor_date: "Start date",
  end_date: "End date",
  ask_units: "Ask for the amount each time",
  auto_mark: "Mark it by itself at its time, with no reminder",
  supply_med: "Medication",
  supply_units: "On hand now",
  supply_per_dose: "Used per dose, when a dose or group doesn't say",
  supply_threshold: "Warn when at or below",
  supply_refill_to: "A full supply is",
  supply_unit: "Counted in (tablets, ml...)",
  supply_refill_add: "A refill adds a full supply to what is left",
  supply_cost: "Cost per unit",
  supply_refills: "Refills left on the prescription",
  full_name: "Full name",
  strength: "Strength",
  brand: "Brand",
  prescribed_for: "Prescribed for",
  dosage: "Dosage instructions",
  prescriber: "Prescribing doctor",
  as_needed: "Take as needed (no schedule)",
  as_needed_amount: "How many each time",
  delivery: "Reminders",
  critical: "Break through silent mode",
  hide_names: "Hide medication names in reminders",
  watch_device: "Apple Watch (optional)",
  alert_zones: "Reminder places",
  travel_miles: "Ask \"Are you travelling?\" beyond (miles)",
  nag_interval: "Remind again every (minutes)",
  nag_minutes: "Mark as missed after (minutes)",
  caretakers: "Caretakers",
  travels_with: "Travels with",
  patient_type: "This is a",
  notify: "Send reminders to",
  pause_switches: "Pause switch for each dose",
  streak: "Streak counter",
  voice_assistants: "Voice assistants can mark",
  voice_as_needed: "Also let them log as-needed medications",
  time_format: "Time format",
  reset_time: "New day starts at",
};

export const HELPERS: Record<string, string> = {
  name: "Like \"Morning pills\". A dose uses the group by this name, so it cannot be changed later.",
  ask_units: "For a dose whose amount varies. You enter the amount when you mark it.",
  auto_mark: "For a dose that is never missed, to keep its count. At its time it is marked and taken off the supply. Nothing is sent, so nobody is told if it was not taken.",
  as_needed: "No reminders. It gets a \"Log a dose\" button on Today, for when one is taken.",
  supply_cost: "0 means don't track cost.",
  supply_refills: "Counts down by one each refill. 0 means don't track.",
  critical: "The phone sounds even when muted or on Do Not Disturb.",
  hide_names: "For a lock screen others can read. A reminder says \"Time for your 8:00 AM dose\", not what is in it.",
  watch_device: "Only for sending reminders to a watch as well. Leave empty for phone only.",
  alert_zones: "Leave empty to use Home.",
  travel_miles: "Further than this from the last reminder place, the reminder asks whether to remind you where you are.",
  nag_interval: "While a dose is due and unmarked.",
  nag_minutes: "A dose not marked this long after its time is recorded as Missed, and its reminders stop.",
  caretakers: "Choose as many as you need.",
  travels_with: "While Whereabouts is Travelling, doses follow this person's time zone.",
  patient_type: "Pets say \"Given\" instead of \"Taken\" and get a Pet care tab.",
  notify: "The Home Assistant notify service that receives the reminders, usually the phone's.",
  pause_switches: "Pauses one dose until you resume it. A paused dose sends no reminders and is not counted missed.",
  streak: "Counts days in a row with every dose marked.",
  voice_assistants: "With only groups, the assistant hears \"Evening pills\", never a medication's name.",
  voice_as_needed: "Each one is known to the assistant by the medication's name.",
  reset_time: "Doses go back to not marked at this time. Keep it between the last dose of one day and the first of the next.",
};

export const TARGETS: Record<string, string> = { phone: "Phone", watch: "Watch", both: "Phone and watch" };

export const ALERT_KINDS: Record<string, string> = {
  nag: "Reminder", notice: "Away notice", travel: "Travelling?", missed: "Missed", clear: "Cleared",
};

export const opts = (pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }));
export const DAYS = opts([
  ["mon", "Mon"], ["tue", "Tue"], ["wed", "Wed"], ["thu", "Thu"],
  ["fri", "Fri"], ["sat", "Sat"], ["sun", "Sun"],
]);
export const TYPES = opts([
  ["person", "Person"], ["dog", "Dog"], ["cat", "Cat"], ["bird", "Bird"], ["rabbit", "Rabbit"], ["other", "Other pet"],
]);
export const NUM = (min: number, max: number, step = 1) => ({ number: { min, max, step, mode: "box" } });
export const snap = (value: any) => JSON.stringify(value ?? null);
/** Order by a name, A to Z, ignoring capitals: lists are searched by eye, not
 * by the order things were entered. */
export const byName = <T>(name: (item: T) => string) =>
  (a: T, b: T) => String(name(a)).localeCompare(String(name(b)), undefined, { sensitivity: "base" });
export const aToZ = (names: string[]) => [...names].sort(byName((n) => n));
