// Pure helpers for the Pill Watch panel (unit tested in test/logic.test.ts).
// Time logic stays in Python: dose switches expose scheduled_at with the
// patient's own UTC offset, so the wall time is read straight from it.

export interface DoseStatus {
  key: "given" | "skipped" | "missed" | "due" | "upcoming" | "paused";
  label: string;
}

const WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const DAY_NAMES: Record<string, string> = {
  mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun",
};

/** "2026-11-28T20:00:00-05:00" -> "20:00" or "8:00 PM" (the patient's zone). */
export function wallTime(iso: string | undefined | null, format: string | undefined): string {
  const m = /T(\d{2}):(\d{2})/.exec(iso || "");
  if (!m) return "";
  const h = Number(m[1]);
  if (format === "24h") return `${m[1]}:${m[2]}`;
  return `${((h + 11) % 12) + 1}:${m[2]} ${h < 12 ? "AM" : "PM"}`;
}

export function doseStatus(state: { state: string; attributes: any }, now: number): DoseStatus {
  const a = state.attributes || {};
  if (a.paused) return { key: "paused", label: "Paused" };
  if (state.state === "on") return { key: "given", label: "Given" };
  if (a.skipped_today) return { key: "skipped", label: "Skipped" };
  if (a.missed) return { key: "missed", label: "Missed" };
  if (a.scheduled_at && Date.parse(a.scheduled_at) <= now) return { key: "due", label: "Due now" };
  return { key: "upcoming", label: "Upcoming" };
}

export function scheduleText(dose: any): string {
  switch (dose.schedule_type) {
    case "interval":
      return Number(dose.interval_days) === 1 ? "Every day" : `Every ${dose.interval_days} days`;
    case "cycle":
      return `${dose.cycle_on} days on, ${dose.cycle_off} off`;
    case "monthly":
      return `Monthly on ${(dose.month_days || []).join(", ")}`;
    case "prn":
      return "As needed";
    case "relative":
      return `${dose.relative_count} a day, ${dose.relative_offset_hours} h apart`;
    default: {
      const days: string[] = dose.days && dose.days.length ? dose.days : WEEK;
      if (days.length === 7) return "Every day";
      const set = new Set(days);
      if (days.length === 2 && set.has("sat") && set.has("sun")) return "Weekends";
      if (days.length === 5 && !set.has("sat") && !set.has("sun")) return "Weekdays";
      return WEEK.filter((d) => set.has(d)).map((d) => DAY_NAMES[d]).join(", ");
    }
  }
}

const TYPE_FIELDS: Record<string, string[]> = {
  weekdays: ["days", "anchor_date", "end_date"],
  interval: ["interval_days", "anchor_date", "end_date"],
  cycle: ["cycle_on", "cycle_off", "anchor_date", "end_date"],
  monthly: ["month_days", "anchor_date", "end_date"],
  relative: ["relative_count", "relative_offset_hours", "days", "anchor_date", "end_date"],
  prn: ["min_interval_hours", "max_per_day"],
};

export function typeFields(scheduleType: string | undefined): string[] {
  return TYPE_FIELDS[scheduleType || "weekdays"] || TYPE_FIELDS.weekdays;
}

/** The dose editor's form data -> the dose/save payload. */
export function doseFormToPayload(form: any): any {
  const type = form.schedule_type || "weekdays";
  const out: any = {
    time: String(form.time || "").slice(0, 5),
    meds: (Array.isArray(form.meds) ? form.meds : [form.meds || ""])
      .map((m: any) => String(m).trim())
      .filter(Boolean)
      .join(", "),
    schedule_type: type,
  };
  for (const key of typeFields(type)) {
    const value = form[key];
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value) && !value.length) continue;
    out[key] = key === "month_days" ? value.map((d: any) => Number(d)) : value;
  }
  // Amount settings: sent whenever the form holds them (the server keeps the
  // saved value for anything a form leaves out).
  if (form.dose_units !== undefined && form.dose_units !== null && form.dose_units !== "") {
    out.dose_units = Number(form.dose_units);
  }
  if (form.ask_units !== undefined) out.ask_units = Boolean(form.ask_units);
  return out;
}

/** A stored dose -> editor form data (the inverse of doseFormToPayload). */
export function doseToForm(dose: any): any {
  const form: any = { ...dose };
  if (Array.isArray(form.month_days)) form.month_days = form.month_days.map(String);
  form.meds = splitMedications(String(dose.meds || ""));
  return form;
}

const SUPPLY_NUMBERS = ["supply_units", "supply_per_dose", "supply_threshold", "supply_refill_to"];

export function supplyFormToPayload(form: any): any {
  const out: any = { supply_med: form.supply_med };
  for (const key of SUPPLY_NUMBERS) out[key] = Number(form[key] ?? 0);
  out.supply_unit = String(form.supply_unit || "").trim();
  out.supply_refill_add = Boolean(form.supply_refill_add);
  for (const key of ["supply_cost", "supply_refills"]) {
    if (form[key] !== undefined && form[key] !== null && form[key] !== "") out[key] = Number(form[key]);
  }
  return out;
}

/** "Vitamin D, Magnesium & Zinc" -> ["Vitamin D", "Magnesium", "Zinc"]. */
export function splitMedications(meds: string): string[] {
  return meds.split(/\s*(?:,|&|\+|\s\/\s)\s*/).map((p) => p.trim()).filter(Boolean);
}

/** Every medication named in a patient's doses. */
export function doseMedications(doses: any[]): string[] {
  const names = new Set<string>();
  for (const dose of doses || []) {
    for (const name of splitMedications(String(dose.meds || ""))) names.add(name);
  }
  return [...names];
}

/** The patient's medication list: scheduled ones (in a dose) first, then any
 * saved with details but not on the schedule yet. */
export function allMedications(
  doses: any[],
  details: any[],
): { name: string; scheduled: boolean }[] {
  const scheduled = doseMedications(doses);
  const known = new Set(scheduled);
  const extra = (details || [])
    .map((d: any) => String(d.med_name || "").trim())
    .filter((n: string) => n && !known.has(n));
  return [
    ...scheduled.map((name) => ({ name, scheduled: true })),
    ...[...new Set(extra)].map((name) => ({ name, scheduled: false })),
  ];
}

/** The slug Home Assistant uses in unique ids ("08:00" + "Vitamin D" -> "08_00_vitamin_d"). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function statusCounts(states: any[], now: number): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const s of states) {
    const key = doseStatus(s, now).key;
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}
