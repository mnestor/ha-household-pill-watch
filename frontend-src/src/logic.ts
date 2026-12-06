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
  // A dose timed from the previous one has no scheduled_at, only a due_at.
  const at = a.scheduled_at || a.due_at;
  if (at && Date.parse(at) <= now) return { key: "due", label: "Due now" };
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

/** Can a dose of this schedule type mark itself at its time? Not one with no
 * time (as needed), nor one timed from when the last was really taken. */
export function selfMarking(scheduleType: string | undefined): boolean {
  return scheduleType !== "prn" && scheduleType !== "relative";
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
  // A dose that marks itself: only one with a clock time of its own, and
  // nobody is there to be asked the amount.
  if (selfMarking(type) && form.auto_mark !== undefined) {
    out.auto_mark = Boolean(form.auto_mark);
    if (out.auto_mark) out.ask_units = false;
  }
  const amounts = amountsFromForm(form, splitMedications(out.meds));
  if (amounts) out.amounts = amounts;
  return out;
}

/** A stored dose -> editor form data (the inverse of doseFormToPayload). */
export function doseToForm(dose: any): any {
  const form: any = { ...dose };
  if (Array.isArray(form.month_days)) form.month_days = form.month_days.map(String);
  form.meds = splitMedications(String(dose.meds || ""));
  delete form.amounts;
  Object.assign(form, amountsToForm(dose.amounts));
  return form;
}

// --- amounts: how many of each medication, as form fields "amount__<name>" ---------

export const AMOUNT = "amount__";

export function amountsToForm(amounts: Record<string, number> | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [name, value] of Object.entries(amounts || {})) out[AMOUNT + name] = Number(value);
  return out;
}

/** The amounts a form holds for these medications (positive ones only). */
export function amountsFromForm(form: any, meds: string[]): Record<string, number> | undefined {
  const out: Record<string, number> = {};
  let any = false;
  for (const med of meds) {
    const value = form[AMOUNT + med];
    if (value === undefined || value === null || value === "") continue;
    any = true;
    if (Number(value) > 0) out[med] = Number(value);
  }
  return any ? out : undefined;
}

/** Form data with an amount for every listed medication (missing ones filled). */
export function fillAmounts(form: any, meds: string[], fallback: (med: string) => number): any {
  const out = { ...form };
  for (const med of meds) {
    if (out[AMOUNT + med] === undefined || out[AMOUNT + med] === null) out[AMOUNT + med] = fallback(med);
  }
  return out;
}

// --- groups: a named set of medications a dose uses by name ---------------------------

export interface Group { name: string; meds: string[]; amounts?: Record<string, number> }

const findGroup = (name: string, groups: Group[] | undefined) =>
  (groups || []).find((g) => g.name.toLowerCase() === name.toLowerCase());

export function isGroup(name: string, groups: Group[] | undefined): boolean {
  return Boolean(findGroup(name, groups));
}

/** "Morning pills, Vitamin C" -> ["NAC", "Milk Thistle", "Vitamin C"]. */
export function expandMeds(meds: string, groups: Group[] | undefined): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const part of splitMedications(meds)) {
    for (const med of findGroup(part, groups)?.meds || [part]) {
      if (!seen.has(med.toLowerCase())) {
        seen.add(med.toLowerCase());
        out.push(med);
      }
    }
  }
  return out;
}

/** How many of each medication a dose uses, where stated: the dose's own
 * amounts, then those of a group it uses. */
export function resolveAmounts(dose: any, groups: Group[] | undefined): Record<string, number> {
  const own: Record<string, number> = {};
  for (const [k, v] of Object.entries(dose.amounts || {})) own[k.toLowerCase()] = Number(v);
  const out: Record<string, number> = {};
  for (const part of splitMedications(String(dose.meds || ""))) {
    const group = findGroup(part, groups);
    if (!group) {
      if (own[part.toLowerCase()] !== undefined) out[part] = own[part.toLowerCase()];
      continue;
    }
    for (const med of group.meds) {
      const stated = Object.entries(group.amounts || {}).find(([k]) => k.toLowerCase() === med.toLowerCase());
      const amount = own[med.toLowerCase()] ?? (stated ? Number(stated[1]) : undefined);
      if (amount !== undefined) out[med] = amount;
    }
  }
  return out;
}

/** What a dose actually holds, when that is more than its name says: the
 * members of a group, and any amount other than one ("NAC, Milk Thistle ×2"). */
export function membersLine(meds: string, groups: Group[] | undefined, amounts: Record<string, number> = {}): string {
  const grouped = splitMedications(meds).some((part) => isGroup(part, groups));
  const amount = (med: string) =>
    Object.entries(amounts || {}).find(([k]) => k.toLowerCase() === med.toLowerCase())?.[1];
  const names = expandMeds(meds, groups);
  if (!grouped && !names.some((n) => amount(n) !== undefined && Number(amount(n)) !== 1)) return "";
  return names.map((n) => (amount(n) !== undefined && Number(amount(n)) !== 1 ? `${n} ×${amount(n)}` : n)).join(", ");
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

/** Every medication in the doses, with groups opened up into their members. */
export function doseMedications(doses: any[], groups: Group[] = []): string[] {
  const names = new Set<string>();
  for (const dose of doses || []) {
    for (const name of expandMeds(String(dose.meds || ""), groups)) names.add(name);
  }
  return [...names];
}

/** The patient's medication list: scheduled ones (in a dose) first, then any
 * saved with details but not on the schedule yet. */
export function allMedications(
  doses: any[],
  details: any[],
  groups: Group[] = [],
): { name: string; scheduled: boolean }[] {
  const scheduled = doseMedications(doses, groups);
  const known = new Set(scheduled);
  // A group's members are medications whether or not a dose uses the group yet.
  const members = groups.flatMap((g) => g.meds);
  const extra = [...(details || []).map((d: any) => String(d.med_name || "").trim()), ...members]
    .filter((n: string) => n && !known.has(n) && !isGroup(n, groups));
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

/** The day a dose is next due, in words: "today", "tomorrow", the weekday
 * when it is within the week, else a short date. "" when it is not due again. */
export function dueDay(date: string | null | undefined, days: number | null | undefined, language = "en"): string {
  if (!date || days === null || days === undefined) return "";
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  const day = new Date(`${date}T12:00:00`);
  return days < 7
    ? day.toLocaleDateString(language, { weekday: "long" })
    : day.toLocaleDateString(language, { weekday: "short", month: "short", day: "numeric" });
}

/** The soonest dose still ahead across a person's dose switches, in words:
 * "today, 8:00 PM", "tomorrow, 9:00 AM", "Monday, 8:00 AM". A dose that is
 * due now or missed is not "next", and as-needed and paused doses never are. */
export function nextDose(states: any[], now: number, language = "en"): string {
  let best: { days: number; clock: string; label: string } | null = null;
  for (const state of states) {
    const a = state?.attributes || {};
    const days = a.next_due_in_days;
    if (days === null || days === undefined || a.schedule_type === "prn" || a.paused) continue;
    if (a.relative && Number(a.chain_position) > 0) continue; // timed from the dose before it
    if (days === 0 && doseStatus(state, now).key !== "upcoming") continue;
    const clock = (days === 0 && /T(\d{2}:\d{2})/.exec(a.scheduled_at || "")?.[1]) || String(a.dose_time || "").slice(0, 5);
    if (!clock) continue;
    if (!best || days < best.days || (days === best.days && clock < best.clock)) {
      best = { days, clock, label: `${dueDay(a.next_due_date, days, language)}, ${wallTime(`T${clock}`, a.time_format)}` };
    }
  }
  return best ? best.label : "";
}
