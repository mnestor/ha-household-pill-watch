// Household Pill Watch: the sidebar panel.
//
// One place to see and manage everything after a person or pet is created:
// today's doses, the schedule, supplies, medication details, alert settings,
// pet care and (for administrators) setup. The server decides who may manage
// whom: a user manages their own entry and the pets they care for; admins
// manage everyone. Visual rules live in DESIGN.md at the repository root.
import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import {
  AMOUNT,
  allMedications,
  amountsFromForm,
  amountsToForm,
  doseFormToPayload,
  doseMedications,
  doseStatus,
  doseToForm,
  expandMeds,
  fillAmounts,
  isGroup,
  membersLine,
  resolveAmounts,
  scheduleText,
  slugify,
  splitMedications,
  statusCounts,
  supplyFormToPayload,
  typeFields,
  wallTime,
} from "./logic.js";

const API = "household_pill_watch";
const CONFIGURE = "/config/integrations/integration/household_pill_watch";
type Tab = "today" | "schedule" | "supplies" | "medications" | "alerts" | "pet" | "setup";
type Editing = { kind: "dose" | "supply" | "medication" | "group"; key: any } | null;

const LABELS: Record<string, string> = {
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
  time_format: "Time format",
  reset_time: "New day starts at",
};

const HELPERS: Record<string, string> = {
  name: "Like \"Morning pills\". A dose uses the group by this name, so it cannot be changed later.",
  meds: "",
  ask_units: "For a dose whose amount varies. You enter the amount when you mark it.",
  as_needed: "No reminders. It gets a \"Log a dose\" button on Today, for when one is taken.",
  supply_cost: "0 means don't track cost.",
  supply_refills: "Counts down by one each refill. 0 means don't track.",
  critical: "The phone sounds even when muted or on Do Not Disturb.",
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
  reset_time: "Doses go back to not marked at this time. Keep it between the last dose of one day and the first of the next.",
};

const TARGETS: Record<string, string> = { phone: "Phone", watch: "Watch", both: "Phone and watch" };

const ALERT_KINDS: Record<string, string> = {
  nag: "Reminder", notice: "Away notice", travel: "Travelling?", missed: "Missed", clear: "Cleared",
};

const opts = (pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }));
const DAYS = opts([
  ["mon", "Mon"], ["tue", "Tue"], ["wed", "Wed"], ["thu", "Thu"],
  ["fri", "Fri"], ["sat", "Sat"], ["sun", "Sun"],
]);
const TYPES = opts([
  ["person", "Person"], ["dog", "Dog"], ["cat", "Cat"], ["bird", "Bird"], ["rabbit", "Rabbit"], ["other", "Other pet"],
]);
const NUM = (min: number, max: number, step = 1) => ({ number: { min, max, step, mode: "box" } });
const snap = (value: any) => JSON.stringify(value ?? null);
/** A to Z, ignoring capitals: a pick-list is searched by eye, not by the order things were entered. */
const aToZ = (names: string[]) => [...names].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));

export class HouseholdPillWatchPanel extends LitElement {
  @property({ attribute: false }) hass: any;
  @property({ type: Boolean }) narrow = false;
  @property({ attribute: false }) panel: any;

  @state() patients: any[] | null = null;
  @state() detail: any = null;
  @state() single = false; // exactly one person or pet: no list, no back arrow
  @state() tab: Tab = "today";
  @state() editing: Editing = null;
  @state() form: any = {};
  @state() alertsForm: any = {};
  @state() petForm: any = {};
  @state() setupForm: any = {};
  @state() error = "";
  @state() loadFailed = false;
  @state() busy = false;
  @state() acting = ""; // the entity or item a tap is being applied to
  @state() confirming = ""; // the inline question that is open, if any
  @state() refillAmount = 0; // how many came, while a refill question is open
  @state() tookAnyway: string[] = []; // ticked while skipping: taken after all
  @state() leaving: (() => void) | null = null; // where the user was going, held by unsaved changes

  private _loaded = false;
  private _linked = false; // the ?entry= link from a notification is followed once
  private _timer?: number;
  private _formBase = "";

  connectedCallback(): void {
    super.connectedCallback();
    // Re-render twice a minute so "Due now" and local time stay current.
    this._timer = window.setInterval(() => this.requestUpdate(), 30000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearInterval(this._timer);
  }

  protected willUpdate(): void {
    if (this.hass && !this._loaded) {
      this._loaded = true;
      this.loadPatients();
    }
  }

  protected updated(changed: Map<string, unknown>): void {
    // An inline question opens with the safe answer focused.
    if ((changed.has("confirming") && this.confirming) || (changed.has("leaving") && this.leaving)) {
      (this.shadowRoot?.querySelector("[data-safe]") as HTMLElement | null)?.focus();
    }
    // Add and Edit open a form that may be below the fold: bring it into view
    // and put focus on its heading.
    if (changed.has("editing") && this.editing) {
      const editor = this.shadowRoot?.querySelector(".editor") as HTMLElement | null;
      const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      editor?.scrollIntoView?.({ behavior: calm ? "auto" : "smooth", block: "start" });
      (editor?.querySelector("h3") as HTMLElement | null)?.focus({ preventScroll: true });
    }
    if (changed.has("tab")) {
      (this.shadowRoot?.querySelector(".tab[aria-selected='true']") as HTMLElement | null)
        ?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    }
  }

  // --- words ------------------------------------------------------------------------

  private get isPet(): boolean {
    return (this.detail?.patient_type || "person") !== "person";
  }

  /** "taken" for a person, "given" for a pet. */
  private word(patientType = this.detail?.patient_type): string {
    return (patientType || "person") === "person" ? "taken" : "given";
  }

  private chipLabel(status: { key: string; label: string }, state: any, patientType?: string): string {
    if (status.key === "given") return this.word(patientType) === "taken" ? "Taken" : "Given";
    if (status.key === "upcoming" && state?.attributes?.schedule_type === "prn") return "As needed";
    return status.label;
  }

  // --- data -----------------------------------------------------------------------

  private ws(type: string, data: any = {}): Promise<any> {
    return this.hass.callWS({ type: `${API}/${type}`, ...data });
  }

  async loadPatients(): Promise<void> {
    this.loadFailed = false;
    this.error = "";
    let patients: any[];
    try {
      patients = await this.ws("patients");
    } catch (err: any) {
      // A failed load is not "you have nobody to manage": say so, offer a retry.
      this.patients = null;
      this.loadFailed = true;
      this.error = err?.message || "No reply from Home Assistant";
      return;
    }
    this.single = patients.length === 1;
    this.patients = patients;
    if (this.detail) return;
    // With only one person or pet to manage, or arriving from a notification
    // (?entry=<id>), go straight to that one's Today.
    let target = this.single ? patients[0] : undefined;
    if (!target && !this._linked) {
      const asked = new URLSearchParams(window.location.search).get("entry");
      target = patients.find((p) => p.entry_id === asked);
    }
    this._linked = true;
    if (target) await this.openPatient(target.entry_id);
  }

  async openPatient(entryId: string): Promise<void> {
    this.editing = null;
    this.error = "";
    this.confirming = "";
    this.tab = "today";
    this.acting = entryId;
    try {
      await this.reloadDetail(entryId);
    } catch (err: any) {
      const name = (this.patients || []).find((p) => p.entry_id === entryId)?.patient || "this entry";
      const message = err?.message || String(err);
      if (this.single) {
        this.loadFailed = true; // never fall back to a one-row list
        this.error = `Couldn't open ${name}: ${message}`;
      } else {
        this.error = `Couldn't open ${name}: ${message}. Tap to try again.`;
      }
    } finally {
      this.acting = "";
    }
  }

  private async reloadDetail(entryId = this.detail?.entry_id): Promise<void> {
    this.detail = await this.ws("patient", { entry_id: entryId });
    this.resetForms();
  }

  private alertsBase(): any {
    const d = this.detail;
    const base: any = {
      ...d.settings,
      nag_minutes: d.reminder?.nag_minutes,
      nag_interval: d.reminder?.nag_interval,
    };
    delete base.caretakers; // pet care has its own tab
    delete base.travels_with;
    return base;
  }

  private resetForms(): void {
    const d = this.detail;
    this.alertsForm = this.alertsBase();
    this.petForm = {
      caretakers: d.settings.caretakers || [],
      travels_with: d.settings.travels_with || "",
    };
    this.setupForm = { ...(d.setup || {}) };
  }

  private back(): void {
    this.detail = null;
    this.editing = null;
    this.error = "";
    this.confirming = "";
    this.loadPatients();
  }

  private toast(message: string): void {
    this.dispatchEvent(
      new CustomEvent("hass-notification", { detail: { message }, bubbles: true, composed: true }),
    );
  }

  private async run(action: () => Promise<any>, done: string): Promise<boolean> {
    this.busy = true;
    this.error = "";
    try {
      await action();
      if (done) this.toast(done);
      return true;
    } catch (err: any) {
      this.error = err?.message || String(err);
      return false;
    } finally {
      this.busy = false;
    }
  }

  // --- unsaved changes ------------------------------------------------------------------

  private differs(form: any, base: any): boolean {
    return Object.keys(form).some((k) => snap(form[k]) !== snap(base?.[k]));
  }

  private dirty(): boolean {
    if (!this.detail) return false;
    if (this.editing) return snap(this.form) !== this._formBase;
    const d = this.detail;
    if (this.tab === "alerts") return this.differs(this.alertsForm, this.alertsBase());
    if (this.tab === "pet") {
      return snap(this.petForm.caretakers || []) !== snap(d.settings.caretakers || [])
        || (this.petForm.travels_with || "") !== (d.settings.travels_with || "");
    }
    if (this.tab === "setup") return this.differs(this.setupForm, d.setup);
    return false;
  }

  private subject(): string {
    if (this.editing) return `this ${this.editing.kind}`;
    return this.tab === "alerts" ? "the alert settings"
      : this.tab === "pet" ? (this.isPet ? "pet care" : "the caretakers") : "setup";
  }

  /** Go somewhere else, unless unsaved changes would be lost: then ask first. */
  private leave(next: () => void): void {
    if (this.dirty()) {
      this.leaving = next;
      return;
    }
    this.editing = null;
    next();
  }

  private async saveCurrent(): Promise<boolean> {
    if (this.editing?.kind === "dose") return this.saveDose();
    if (this.editing?.kind === "supply") return this.saveSupply();
    if (this.editing?.kind === "medication") return this.saveMedication();
    if (this.editing?.kind === "group") return this.saveGroup();
    if (this.tab === "alerts") return this.saveAlerts();
    if (this.tab === "pet") return this.savePetCare();
    return this.saveSetup();
  }

  private async guardSave(): Promise<void> {
    const next = this.leaving;
    if (await this.saveCurrent()) {
      this.leaving = null;
      next?.();
    }
  }

  private guardDiscard(): void {
    const next = this.leaving;
    this.leaving = null;
    this.editing = null;
    this.error = "";
    this.resetForms();
    next?.();
  }

  private showTab(key: Tab): void {
    if (key === this.tab) return;
    this.leave(() => {
      this.tab = key;
      this.error = "";
      this.confirming = "";
    });
  }

  // --- entity helpers -----------------------------------------------------------------

  private st(entityId: string | null | undefined): any {
    return entityId ? this.hass?.states?.[entityId] : undefined;
  }

  /** As-needed medications: no schedule, logged when one is taken. */
  private asNeeded(entities: any): any[] {
    return (entities?.dose_switches || [])
      .map((id: string) => this.st(id))
      .filter((s: any) => s && s.attributes.medications !== undefined && s.attributes.schedule_type === "prn");
  }

  private todayDoses(entities: any): any[] {
    return (entities?.dose_switches || [])
      .map((id: string) => this.st(id))
      .filter((s: any) => s && s.attributes.medications !== undefined)
      .filter((s: any) => s.attributes.scheduled_today && s.attributes.schedule_type !== "prn")
      .sort((a: any, b: any) =>
        String(a.attributes.scheduled_at || a.attributes.due_at || a.attributes.dose_time).localeCompare(
          String(b.attributes.scheduled_at || b.attributes.due_at || b.attributes.dose_time),
        ),
      );
  }

  /** A tap that changes something in Home Assistant: one at a time, confirmed
   * with a toast, and a failure is shown instead of swallowed. */
  private async act(
    domain: string, service: string, entityId: string, done: string, data: any = {},
  ): Promise<void> {
    if (this.acting) return;
    this.acting = entityId;
    await this.run(() => this.hass.callService(domain, service, { entity_id: entityId, ...data }), done);
    this.acting = "";
  }

  async remindHere(): Promise<void> {
    let name = "";
    await this.run(async () => {
      const result = await this.ws("place/add", { entry_id: this.detail.entry_id });
      name = result?.place?.name || "this spot";
    }, "");
    if (name) this.toast(`Saved "${name}". Reminders now reach you here.`);
  }

  // --- editors ------------------------------------------------------------------------

  private open(editing: Editing, form: any): void {
    this.error = "";
    this.confirming = "";
    this.editing = editing;
    this.form = form;
    this._formBase = snap(form);
  }

  /** How many of a medication to assume until someone says: what its supply
   * uses per dose, or one. */
  private usualAmount = (med: string): number => {
    const supply = (this.detail.supplies || []).find((s: any) => s.supply_med === med);
    return supply ? Number(supply.supply_per_dose) || 1 : 1;
  };

  /** The medications a dose form lists itself (a group brings its own amounts). */
  private ownMeds(form: any): string[] {
    return (Array.isArray(form.meds) ? form.meds : []).filter((m: string) => !isGroup(m, this.detail.groups));
  }

  private withAmounts(form: any, meds: string[]): any {
    return fillAmounts(form, meds, this.usualAmount);
  }

  editDose(index: number | null): void {
    const form = index === null
      ? { time: "08:00", meds: [], schedule_type: "weekdays", days: DAYS.map((d) => d.value), ask_units: false }
      : doseToForm(this.detail.doses[index]);
    this.open({ kind: "dose", key: index }, this.withAmounts(form, this.ownMeds(form)));
  }

  editGroup(name: string | null): void {
    const group = (this.detail.groups || []).find((g: any) => g.name === name);
    const form = group
      ? { meds: [...group.meds], ...amountsToForm(group.amounts) }
      : { name: "", meds: [] };
    this.open({ kind: "group", key: name }, this.withAmounts(form, form.meds));
  }

  async saveGroup(): Promise<boolean> {
    const meds: string[] = this.form.meds || [];
    const group = {
      name: this.editing?.key ?? String(this.form.name || "").trim(),
      meds,
      amounts: amountsFromForm(this.form, meds) || {},
    };
    const ok = await this.run(
      () => this.ws("group/save", { entry_id: this.detail.entry_id, group }), "Group saved");
    if (ok) {
      this.editing = null;
      await this.reloadDetail();
    }
    return ok;
  }

  async deleteGroup(name: string): Promise<void> {
    const ok = await this.run(
      () => this.ws("group/remove", { entry_id: this.detail.entry_id, name }), `${name} deleted`);
    if (ok) {
      this.editing = null;
      await this.reloadDetail();
    }
  }

  async saveDose(): Promise<boolean> {
    const msg: any = { entry_id: this.detail.entry_id, dose: doseFormToPayload(this.form) };
    if (this.editing?.key !== null && this.editing?.key !== undefined) msg.index = this.editing.key;
    const ok = await this.run(() => this.ws("dose/save", msg), "Dose saved");
    if (ok) {
      this.editing = null;
      await this.reloadDetail();
    }
    return ok;
  }

  async deleteDose(index: number): Promise<void> {
    const ok = await this.run(
      () => this.ws("dose/remove", { entry_id: this.detail.entry_id, index }), "Dose deleted");
    if (ok) {
      this.editing = null;
      await this.reloadDetail();
    }
  }

  private supplyLive(med: string): any {
    return this.st(this.detail.entities?.supplies?.[slugify(med)]);
  }

  editSupply(med: string | null): void {
    const existing = (this.detail.supplies || []).find((s: any) => s.supply_med === med);
    const live = existing ? this.supplyLive(existing.supply_med) : undefined;
    this.open(
      { kind: "supply", key: med },
      existing
        // The saved number is the starting count; what is on hand now is the live one.
        ? { supply_cost: 0, supply_refills: 0, ...existing, ...(live ? { supply_units: Number(live.state) } : {}) }
        : { supply_med: "", supply_units: 30, supply_per_dose: 1, supply_threshold: 7, supply_refill_to: 30,
            supply_cost: 0, supply_refills: 0 },
    );
  }

  async saveSupply(): Promise<boolean> {
    const payload = supplyFormToPayload(this.form);
    const entity = this.detail.entities?.supplies?.[slugify(String(payload.supply_med || ""))];
    const live = this.st(entity);
    const ok = await this.run(async () => {
      // A corrected count goes to the live counter first: saving reloads it from there.
      if (this.editing?.key && live && Number(live.state) !== payload.supply_units) {
        await this.hass.callService("number", "set_value", { entity_id: entity, value: payload.supply_units });
      }
      await this.ws("supply/save", { entry_id: this.detail.entry_id, supply: payload });
    }, "Supply saved");
    if (ok) {
      this.editing = null;
      await this.reloadDetail();
    }
    return ok;
  }

  async deleteSupply(med: string): Promise<void> {
    const ok = await this.run(
      () => this.ws("supply/remove", { entry_id: this.detail.entry_id, med }), `Stopped tracking ${med}`);
    if (ok) {
      this.editing = null;
      await this.reloadDetail();
    }
  }

  /** The as-needed entry of exactly this medication, if it has one. */
  private asNeededEntry(name: string | null): any {
    return (this.detail.doses || []).find((d: any) => d.schedule_type === "prn"
      && String(d.meds || "").trim().toLowerCase() === String(name || "").trim().toLowerCase());
  }

  editMedication(name: string | null): void {
    const existing = (this.detail.medications || []).find((m: any) => m.med_name === name);
    const entry = this.asNeededEntry(name);
    this.open({ kind: "medication", key: name }, {
      ...(existing || {}),
      med_name: name ?? "",
      as_needed: Boolean(entry),
      as_needed_amount: Number(Object.values(entry?.amounts || {})[0]) || this.usualAmount(name || ""),
      min_interval_hours: Number(entry?.min_interval_hours) || 0,
      max_per_day: Number(entry?.max_per_day) || 0,
    });
  }

  async saveMedication(): Promise<boolean> {
    const { as_needed, as_needed_amount, min_interval_hours, max_per_day, ...details } = this.form;
    const medication = {
      ...details,
      med_name: String(this.form.med_name || "").trim(),
      as_needed: {
        on: Boolean(as_needed),
        amount: Number(as_needed_amount) || 1,
        min_interval_hours: Number(min_interval_hours) || 0,
        max_per_day: Number(max_per_day) || 0,
      },
    };
    const was = this.editing?.key;
    const rename = was && was !== medication.med_name ? { rename_from: was } : {};
    const ok = await this.run(
      () => this.ws("medication/save", { entry_id: this.detail.entry_id, medication, ...rename }),
      "Medication saved");
    if (ok) {
      this.editing = null;
      await this.reloadDetail();
    }
    return ok;
  }

  async deleteMedication(name: string, keepDetails = false): Promise<void> {
    const ok = await this.run(
      () => this.ws("medication/remove", { entry_id: this.detail.entry_id, name, keep_details: keepDetails }),
      keepDetails ? `${name} stopped` : `${name} deleted`);
    if (ok) {
      this.editing = null;
      await this.reloadDetail();
    }
  }

  async saveAlerts(): Promise<boolean> {
    const f = this.alertsForm;
    const settings: any = {
      delivery: f.delivery,
      critical: Boolean(f.critical),
      travel_miles: Number(f.travel_miles),
      alert_zones: f.alert_zones && f.alert_zones.length ? f.alert_zones : ["zone.home"],
    };
    if (f.watch_device !== undefined) settings.watch_device = f.watch_device || null;
    const reminder = { nag_minutes: Number(f.nag_minutes), nag_interval: Number(f.nag_interval) };
    const ok = await this.run(
      () => this.ws("alerts/save", { entry_id: this.detail.entry_id, settings, reminder }), "Alert settings saved");
    if (ok) await this.reloadDetail();
    return ok;
  }

  async savePetCare(): Promise<boolean> {
    const settings = {
      caretakers: this.petForm.caretakers || [],
      travels_with: this.petForm.travels_with || null,
    };
    const ok = await this.run(
      () => this.ws("settings/update", { entry_id: this.detail.entry_id, settings }),
      this.isPet ? "Pet care saved" : "Caretakers saved");
    if (ok) await this.reloadDetail();
    return ok;
  }

  async saveSetup(): Promise<boolean> {
    const setup = { ...this.setupForm, reset_time: String(this.setupForm.reset_time || "00:01").slice(0, 5) };
    const ok = await this.run(
      () => this.ws("setup/save", { entry_id: this.detail.entry_id, setup }), "Setup saved");
    if (ok) await this.reloadDetail();
    return ok;
  }

  // --- render: shell --------------------------------------------------------------------

  render() {
    if (!this.hass) return nothing;
    const showBack = this.detail && !this.single;
    return html`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        ${showBack
          ? html`<button class="icon" data-action="back" title="All people and pets" aria-label="All people and pets"
              @click=${() => this.leave(() => this.back())}>←</button>`
          : nothing}
        <h1>${this.detail ? this.detail.patient : "Pill Watch"}</h1>
        <span class="spacer"></span>
        ${this.hass.user?.is_admin
          ? html`<a class="link" href=${CONFIGURE}>Add a person or pet</a>`
          : nothing}
      </div>
      <div class="content">
        ${this.error && !this.loadFailed && !this.errorIsInline()
          ? html`<div class="strip danger" role="alert">${this.error}</div>` : nothing}
        ${this.loadFailed || !this.detail ? this.renderOverview() : this.renderPatient()}
      </div>
    `;
  }

  /** Editors and the settings forms show the error beside their Save button. */
  private errorIsInline(): boolean {
    return Boolean(this.detail)
      && (this.editing !== null || this.tab === "alerts" || this.tab === "pet" || this.tab === "setup");
  }

  private inlineError() {
    return this.error ? html`<div class="error" role="alert">${this.error}</div>` : nothing;
  }

  /** A question asked in place, in the row it is about. The safe answer is
   * focused and Escape picks it. */
  private ask(question: string, yes: string, no: string, onYes: () => Promise<any> | void, danger = false) {
    const close = () => { this.confirming = ""; };
    return html`<div class="confirm" role="group" aria-label=${question}
        @keydown=${(ev: KeyboardEvent) => { if (ev.key === "Escape") close(); }}>
      <div>${question}</div>
      <div class="item-actions">
        <button class=${danger ? "danger" : "primary"} data-action="confirm" ?disabled=${this.busy}
          @click=${async () => { close(); await onYes(); }}>${yes}</button>
        <button data-safe data-action="keep" @click=${close}>${no}</button>
      </div>
    </div>`;
  }

  /** Save / Cancel, or the unsaved-changes question when the user tried to leave. */
  private formFooter(saveLabel: string, save: () => Promise<any>, cancel?: () => void) {
    if (this.leaving) {
      return html`${this.inlineError()}
        <div class="confirm guard" role="group" aria-label="Unsaved changes"
            @keydown=${(ev: KeyboardEvent) => { if (ev.key === "Escape") this.leaving = null; }}>
          <div>You changed ${this.subject()} and haven't saved it.</div>
          <div class="item-actions">
            <button class="primary" data-action="guard-save" ?disabled=${this.busy}
              @click=${() => this.guardSave()}>Save changes</button>
            <button data-action="guard-discard" @click=${() => this.guardDiscard()}>Discard changes</button>
            <button class="quiet" data-safe data-action="guard-keep"
              @click=${() => { this.leaving = null; }}>Keep editing</button>
          </div>
        </div>`;
    }
    return html`${this.inlineError()}
      <div class="item-actions form-actions">
        <button class="primary" data-action="save" ?disabled=${this.busy} @click=${save}>${saveLabel}</button>
        ${cancel ? html`<button class="quiet" data-action="cancel" @click=${cancel}>Cancel</button>` : nothing}
      </div>`;
  }

  private cancelEdit = (): void => {
    this.editing = null;
    this.error = "";
    this.confirming = "";
  };

  private haForm(schema: any[], data: any, onChange: (v: any) => void) {
    return html`<ha-form .hass=${this.hass} .data=${data} .schema=${schema}
      .computeLabel=${(s: any) => String(s.name).startsWith(AMOUNT)
        ? `${String(s.name).slice(AMOUNT.length)}: how many each time` : LABELS[s.name] || s.name}
      .computeHelper=${(s: any) => HELPERS[s.name] || ""}
      @value-changed=${(ev: any) => onChange({ ...ev.detail.value })}></ha-form>`;
  }

  // --- render: list of people and pets --------------------------------------------------

  private renderOverview() {
    if (this.loadFailed) {
      return html`<div class="empty" role="alert">
        <h2>Couldn't load Pill Watch</h2>
        <p>${this.error}</p>
        <button class="primary" data-action="retry" @click=${() => this.loadPatients()}>Try again</button>
      </div>`;
    }
    if (this.patients === null || (this.single && !this.detail)) {
      const name = this.single ? this.patients?.[0]?.patient : "Pill Watch";
      return html`<div class="empty">Loading ${name}…</div>`;
    }
    if (!this.patients.length) {
      return html`<div class="empty">
        <h2>No one to manage yet</h2>
        <p>Add a person or pet in <a href=${CONFIGURE}>Settings → Devices &amp; services</a>.
          A person you are linked to, or a pet you care for, then shows up here.</p>
      </div>`;
    }
    const now = Date.now();
    const icons: Record<string, string> = {
      person: "🧑", dog: "🐕", cat: "🐈", bird: "🐦", rabbit: "🐇", other: "🐾",
    };
    return html`<div class="card list">
      ${this.patients.map((p) => {
        const doses = this.todayDoses(p.entities);
        const counts = statusCounts(doses, now);
        const delivery = this.st(p.entities?.alerts)?.state;
        const local = this.st(p.entities?.local_time);
        const next = doses.find((s: any) => doseStatus(s, now).key === "upcoming" && s.attributes.scheduled_at);
        const nextTime = next ? wallTime(next.attributes.scheduled_at, next.attributes.time_format) : "";
        const words: Record<string, string> = { given: this.word(p.patient_type) };
        return html`<button class="patient-row" ?disabled=${this.acting === p.entry_id}
            @click=${() => this.openPatient(p.entry_id)}>
          <span class="avatar" aria-hidden="true">${icons[p.patient_type] || icons.other}</span>
          <span class="who">
            <span class="name">${p.patient}</span>
            <span class="meta">${p.patient_type === "person" ? "Person" : p.patient_type}${
              local ? html` · ${local.state}` : nothing}${nextTime ? html` · next ${nextTime}` : nothing}</span>
          </span>
          <span class="chips">
            ${(["missed", "due", "upcoming", "given", "skipped"] as const).map((k) =>
              counts[k] ? html`<span class="chip ${k}">${counts[k]} ${words[k] || k}</span>` : nothing,
            )}
            ${doses.length ? nothing : html`<span class="meta">No doses today</span>`}
            ${delivery === "off" ? html`<span class="chip missed">Reminders off</span>` : nothing}
            ${delivery === "shadow" ? html`<span class="chip due">Test mode</span>` : nothing}
          </span>
          <span class="chevron" aria-hidden="true">›</span>
        </button>`;
      })}
    </div>`;
  }

  // --- render: one person or pet --------------------------------------------------------

  private tabs(): [Tab, string][] {
    const tabs: [Tab, string][] = [
      ["today", "Today"],
      ["schedule", "Schedule"],
      ["supplies", "Supplies"],
      ["medications", "Medications"],
      ["alerts", "Alerts"],
    ];
    // A pet, or a person with no Home Assistant person of their own, is looked
    // after by caretakers.
    if (!this.detail.person) tabs.push(["pet", this.isPet ? "Pet care" : "Caretakers"]);
    if (this.hass.user?.is_admin) tabs.push(["setup", "Setup"]);
    return tabs;
  }

  private tabKey(ev: KeyboardEvent): void {
    const keys = this.tabs().map(([k]) => k);
    const step = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    ev.preventDefault();
    this.showTab(keys[(keys.indexOf(this.tab) + step + keys.length) % keys.length]);
    this.updateComplete.then(() =>
      (this.shadowRoot?.querySelector(".tab[aria-selected='true']") as HTMLElement | null)?.focus());
  }

  private renderPatient() {
    return html`
      <div class="tabs" role="tablist" aria-label="Sections" @keydown=${(ev: KeyboardEvent) => this.tabKey(ev)}>
        ${this.tabs().map(([key, label]) => html`<button class="tab" role="tab" id="tab-${key}"
          aria-selected=${this.tab === key ? "true" : "false"} aria-controls="tabpanel"
          tabindex=${this.tab === key ? 0 : -1} data-tab=${key}
          @click=${() => this.showTab(key)}>${label}</button>`)}
      </div>
      <div id="tabpanel" role="tabpanel" aria-labelledby="tab-${this.tab}">
        ${this.tab === "today" ? this.renderToday() : nothing}
        ${this.tab === "schedule" ? this.renderSchedule() : nothing}
        ${this.tab === "supplies" ? this.renderSupplies() : nothing}
        ${this.tab === "medications" ? this.renderMedications() : nothing}
        ${this.tab === "alerts" ? this.renderAlerts() : nothing}
        ${this.tab === "pet" ? this.renderPet() : nothing}
        ${this.tab === "setup" ? this.renderSetup() : nothing}
      </div>
    `;
  }

  /** Whether reminders reach anyone, as a sentence. Off and test mode are a
   * strip nobody can miss; on is one quiet line. */
  private renderReminderState() {
    const e = this.detail.entities || {};
    const alerts = this.st(e.alerts);
    const a = alerts?.attributes || {};
    const name = this.detail.patient;
    const toAlerts = (label: string) =>
      html`<button data-action="open-alerts" @click=${() => this.showTab("alerts")}>${label}</button>`;
    const local = this.st(e.local_time);
    const zone = this.st(e.time_zone);
    const elsewhere = local && zone && zone.state !== this.hass.config?.time_zone;
    const clock = elsewhere
      ? html`<div class="meta clock">${name}'s time: ${wallTime(`T${local.state}`, this.detail.setup?.time_format)}
          (${String(zone.state).split("/").pop()!.replace(/_/g, " ")})</div>`
      : nothing;
    if (alerts?.state === "live") {
      const place = a.closest_zone || "home";
      const where = a.travelling
        ? `Travelling, ${a.miles_from_last_zone ?? "?"} mi from ${place}`
        : a.in_zone ? `At ${place}` : `Away from ${place}: reminders start again there`;
      return html`<div class="state-line" role="status">Reminders are on · ${where}</div>${clock}`;
    }
    if (alerts?.state === "shadow") {
      return html`<div class="strip warn" role="status">
        <div><strong>! Reminders are in test mode.</strong> Pill Watch logs each reminder but sends nothing
          to any phone.</div>${toAlerts("Turn reminders on")}</div>${clock}`;
    }
    if (alerts?.state === "off") {
      return html`<div class="strip danger" role="alert">
        <div><strong>! Reminders are off.</strong> Nobody is reminded about ${name}'s doses.</div>
        ${toAlerts("Turn reminders on")}</div>${clock}`;
    }
    return html`<div class="strip warn" role="status">
      <div><strong>! Can't tell if reminders are on.</strong></div>${toAlerts("Check alerts")}</div>${clock}`;
  }

  /** Skipping a dose of several medications: tick the ones that were taken
   * after all. Nothing ticked skips the whole dose; anything ticked marks the
   * dose with the rest left out, so their supplies are not counted down. */
  private askSkip(id: string, meds: string[], what: string) {
    const word = this.word();
    const close = () => { this.confirming = ""; };
    const took = this.tookAnyway.filter((m) => meds.includes(m));
    const toggle = (med: string, on: boolean) => {
      this.tookAnyway = on ? [...this.tookAnyway, med] : this.tookAnyway.filter((m) => m !== med);
    };
    const go = async () => {
      const taken = this.tookAnyway.filter((m) => meds.includes(m));
      const skipped = meds.filter((m) => !taken.includes(m));
      close();
      if (!taken.length || !skipped.length) {
        // All ticked is simply the whole dose; none ticked is a plain skip.
        return taken.length
          ? this.act("switch", "turn_on", id, `Marked ${word}: ${what}`)
          : this.act(API, "skip_today", id, `Skipped for today: ${what}`);
      }
      return this.act(API, "mark_given", id,
        `Marked ${word}: ${taken.join(", ")}. Skipped: ${skipped.join(", ")}`, { skipped });
    };
    return html`<div class="confirm" role="group" aria-label="Skip this dose"
        @keydown=${(ev: KeyboardEvent) => { if (ev.key === "Escape") close(); }}>
      <div>Skip this dose today? Tick any you did take.</div>
      <div class="checks">
        ${meds.map((med) => html`<label class="check"><input type="checkbox"
          .checked=${took.includes(med)}
          @change=${(ev: any) => toggle(med, ev.target.checked)}><span>${med}</span></label>`)}
      </div>
      <div class="item-actions">
        <button class=${took.length ? "primary" : ""} data-action="confirm" ?disabled=${this.busy} @click=${go}>
          ${!took.length ? "Skip the whole dose"
            : took.length === meds.length ? `Mark all ${word}`
            : `Mark ${took.length} ${word}, skip the rest`}</button>
        <button data-safe data-action="keep" @click=${close}>Keep dose</button>
      </div>
    </div>`;
  }

  private renderDose(s: any, now: number) {
    const e = this.detail.entities || {};
    const status = doseStatus(s, now);
    const asNeeded = s.attributes.schedule_type === "prn";
    const at = s.attributes.scheduled_at || s.attributes.due_at;
    const time = asNeeded ? "" : at ? wallTime(at, s.attributes.time_format) : s.attributes.dose_time;
    const meds = s.attributes.medications;
    const what = time ? `${meds} (${time})` : meds;
    const word = this.word();
    const id = s.entity_id;
    const busy = this.acting === id;
    const pause = e.pause_switches?.[id];
    const loud = status.key === "due" || status.key === "missed";
    const inside = membersLine(String(meds || ""), this.detail.groups, s.attributes.amounts);
    let actions: unknown = nothing;
    const inDose = aToZ(expandMeds(String(meds || ""), this.detail.groups));
    const left: string[] = s.attributes.skipped || [];
    if (this.confirming === `skip:${id}`) {
      actions = inDose.length > 1
        ? this.askSkip(id, inDose, what)
        : this.ask("Skip this dose today? No more reminders for it today.", "Skip dose", "Keep dose",
            () => this.act(API, "skip_today", id, `Skipped for today: ${what}`));
    } else if (status.key === "given") {
      actions = html`<div class="item-actions"><button class="quiet" data-action="undo" ?disabled=${busy}
        aria-label="Undo ${word}: ${what}"
        @click=${() => this.act("switch", "turn_off", id, `Marked not ${word}: ${what}`)}>Undo</button></div>`;
    } else if (status.key === "skipped") {
      actions = html`<div class="item-actions"><button class="quiet" data-action="unskip" ?disabled=${busy}
        aria-label="Undo skip: ${what}"
        @click=${() => this.act(API, "unskip_today", id, `Skip undone: ${what}`)}>Undo skip</button></div>`;
    } else if (status.key === "paused") {
      if (pause && this.st(pause)?.state === "on") {
        actions = html`<div class="item-actions"><button data-action="resume" ?disabled=${this.acting === pause}
          aria-label="Resume: ${what}"
          @click=${() => this.act("switch", "turn_off", pause, `Resumed: ${what}`)}>Resume</button></div>`;
      }
    } else {
      actions = html`<div class="item-actions">
        <button class=${loud ? "primary grow" : "grow"} data-action="taken" ?disabled=${busy}
          aria-label="Mark ${word}: ${what}"
          @click=${() => this.act("switch", "turn_on", id, `Marked ${word}: ${what}`)}>Mark ${word}</button>
        ${asNeeded ? nothing : html`<button data-action="skip" ?disabled=${busy} aria-label="Skip today: ${what}"
          @click=${() => { this.tookAnyway = []; this.confirming = `skip:${id}`; }}>Skip today</button>`}
      </div>`;
    }
    return html`<div class="item">
      <div class="item-what">
        <span class="time">${time}</span>
        <span class="chip ${status.key}">${this.chipLabel(status, s)}</span>
        <span class="name">${meds}${inside ? html`<span class="meta">${inside}</span>` : nothing}
          ${status.key === "given" && left.length
            ? html`<span class="meta">Not ${word}: ${aToZ(left).join(", ")}</span>` : nothing}</span>
      </div>
      ${actions}
    </div>`;
  }

  /** Medications with no schedule: one button to log a dose when it is taken.
   * Logging cannot be undone, so it asks first. */
  private renderAsNeeded() {
    const e = this.detail.entities || {};
    const doses = this.asNeeded(e);
    if (!doses.length) return nothing;
    const format = this.detail.setup?.time_format || "12h";
    return html`<div class="card" data-card="as-needed">
      <h3>As needed</h3>
      ${doses.map((s: any) => {
        const id = s.entity_id;
        const meds = String(s.attributes.medications || "");
        const roles = e.as_needed?.[id] || {};
        const inside = membersLine(meds, this.detail.groups, s.attributes.amounts);
        const count = Number(this.st(roles.doses_today)?.state) || 0;
        const last = wallTime(this.st(roles.last_taken)?.state, format);
        const names = expandMeds(meds, this.detail.groups);
        const supply = names.length === 1 ? this.supplyLive(names[0]) : undefined;
        const left = supply ? ` ${Number(supply.state)} on hand.` : "";
        const over = this.st(roles.guard)?.state === "on";
        const log = () => roles.log
          ? this.act("button", "press", roles.log, `Logged: ${meds}`)
          : this.act("switch", "turn_on", id, `Logged: ${meds}`);
        return html`<div class="item">
          <div class="item-what">
            <span class="name">${meds}${inside ? html`<span class="meta">${inside}</span>` : nothing}
              <span class="meta">${count ? `${count} today${last ? ` · last ${last}` : ""}` : "None today"}</span></span>
            ${over ? html`<span class="chip missed">Limit reached</span>` : nothing}
          </div>
          ${this.confirming === `log:${id}`
            ? this.ask(`Log a dose of ${meds} now?${left}`, "Log dose", "Cancel", log)
            : html`<div class="item-actions"><button class="grow" data-action="log" aria-label="Log a dose: ${meds}"
                ?disabled=${this.acting === (roles.log || id)}
                @click=${() => { this.confirming = `log:${id}`; }}>Log a dose</button></div>`}
        </div>`;
      })}
    </div>`;
  }

  private renderToday() {
    const e = this.detail.entities || {};
    const now = Date.now();
    const doses = this.todayDoses(e);
    const a = this.st(e.alerts)?.attributes || {};
    const skipNext = this.st(e.skip_next);
    const format = this.detail.setup?.time_format || "12h";
    return html`
      ${this.renderReminderState()}
      <div class="card">
        ${doses.length
          ? doses.map((s: any) => this.renderDose(s, now))
          : (this.detail.doses || []).length
            ? html`<div class="muted">No doses today.</div>`
            : html`<div class="muted">No doses set up yet.</div>
                <div class="item-actions add"><button class="primary" data-action="first-dose"
                  @click=${() => this.leave(() => { this.tab = "schedule"; this.editDose(null); })}>Set up a dose</button></div>`}
      </div>
      ${this.renderAsNeeded()}
      <div class="card">
        <h3>Controls</h3>
        ${skipNext
          ? html`<div class="row"><span>Skip the next dose${skipNext.attributes.target_dose_time
              ? ` (${skipNext.attributes.target_dose_time})` : ""}</span>
              <button data-action="skip-next" ?disabled=${this.acting === e.skip_next}
                @click=${() => this.act("switch", "toggle", e.skip_next,
                  skipNext.state === "on" ? "The next dose is back on" : "The next dose will be skipped")}>
                ${skipNext.state === "on" ? "Don't skip it" : "Skip next"}</button></div>`
          : nothing}
        ${e.remind_me_here
          ? html`<div class="row"><span>Away from home? Get reminders at this spot.</span>
              <button data-action="remind-here" ?disabled=${this.busy}
                @click=${() => this.remindHere()}>Remind me here</button></div>`
          : nothing}
      </div>
      <div class="card">
        <h3>Recent reminders</h3>
        ${(a.recent || []).length
          ? (a.recent || []).map((r: any) => html`<div class="row">
              <span class="meta">${wallTime(r.time, format)} · ${this.st(r.dose)?.attributes?.medications || r.dose}</span>
              <span class="chip ${r.kind}">${ALERT_KINDS[r.kind] || r.kind}${r.in_zone ? "" : " (away)"}</span></div>`)
          : html`<div class="muted">No reminders yet.</div>`}
      </div>
    `;
  }

  /** A select entity, changed right away (it is not part of a form). */
  private entitySelect(state: any, entityId: string, label: string, names: Record<string, string> = {}) {
    const name = (o: string) => names[o] || o.charAt(0).toUpperCase() + o.slice(1);
    return html`<select aria-label=${label} ?disabled=${this.acting === entityId} @change=${(ev: any) =>
      this.act("select", "select_option", entityId, `${label}: ${name(ev.target.value)}`, { option: ev.target.value })}>
      ${(state.attributes.options || []).map((o: string) =>
        html`<option value=${o} ?selected=${o === state.state}>${name(o)}</option>`)}
    </select>`;
  }

  // --- render: schedule -----------------------------------------------------------------

  private doseSchema() {
    const all: Record<string, any> = {
      days: { name: "days", selector: { select: { multiple: true, mode: "list", options: DAYS } } },
      interval_days: { name: "interval_days", selector: NUM(1, 365) },
      cycle_on: { name: "cycle_on", selector: NUM(1, 365) },
      cycle_off: { name: "cycle_off", selector: NUM(0, 365) },
      month_days: {
        name: "month_days",
        selector: { select: { multiple: true, mode: "dropdown",
          options: Array.from({ length: 31 }, (_, i) => String(i + 1)) } },
      },
      relative_count: { name: "relative_count", selector: NUM(2, 12) },
      relative_offset_hours: { name: "relative_offset_hours", selector: NUM(0.5, 24, 0.5) },
      min_interval_hours: { name: "min_interval_hours", selector: NUM(0, 48, 0.5) },
      max_per_day: { name: "max_per_day", selector: NUM(0, 24) },
      anchor_date: { name: "anchor_date", selector: { date: {} } },
      end_date: { name: "end_date", selector: { date: {} } },
    };
    return [
      { name: "time", required: true, selector: { time: {} } },
      {
        name: "meds",
        required: true,
        selector: { select: { multiple: true, custom_value: true, mode: "dropdown", options: this.medOptions() } },
      },
      ...this.ownMeds(this.form).map((m) => ({ name: AMOUNT + m, selector: NUM(0.25, 99, 0.25) })),
      {
        name: "schedule_type", required: true,
        selector: { select: { mode: "dropdown", options: opts([
          ["weekdays", "On days of the week"], ["interval", "Every N days"],
          ["cycle", "On/off cycle"], ["monthly", "Monthly"],
          ["relative", "Several a day, timed from the last"],
          // Kept only for an existing as-needed entry of several medications;
          // for one medication it is "Take as needed" on the Medications tab.
          ...(this.form.schedule_type === "prn" ? [["prn", "As needed"] as [string, string]] : []),
        ]) } },
      },
      ...typeFields(this.form.schedule_type).map((k) => all[k]),
      ...(this.form.schedule_type === "relative" ? [] : [{ name: "ask_units", selector: { boolean: {} } }]),
    ];
  }

  /** What a dose can hold: the groups first, then every medication. */
  private medOptions(): any[] {
    const d = this.detail;
    const groups: any[] = d.groups || [];
    const names = aToZ(allMedications(d.doses, d.medications, groups).map((m) => m.name));
    if (!groups.length) return names;
    return [
      ...[...groups].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }))
        .map((g) => ({ value: g.name, label: `${g.name} (group: ${g.meds.join(", ")})` })),
      ...names.map((n) => ({ value: n, label: n })),
    ];
  }

  /** The destructive action sits alone under the form, apart from Save, and
   * asks before it acts. */
  private removal(key: string, label: string, question: string, yes: string, no: string, onYes: () => Promise<any>) {
    if (this.leaving) return nothing;
    return html`<div class="removal">
      ${this.confirming === key
        ? this.ask(question, yes, no, onYes, true)
        : html`<button class="danger" data-action="remove" @click=${() => { this.confirming = key; }}>${label}</button>`}
    </div>`;
  }

  private renderSchedule() {
    const d = this.detail;
    const adding = this.editing?.kind === "dose" && this.editing.key === null;
    const form = () => this.haForm(this.doseSchema(), this.form,
      (v) => (this.form = this.withAmounts(v, this.ownMeds(v))));
    return html`<div class="card">
      ${(d.doses || []).length
        // Shown by time, then name; "i" stays the dose's place in the saved list.
        ? d.doses.map((dose: any, i: number) => ({ dose, i }))
            .sort((a: any, b: any) => String(a.dose.time).localeCompare(String(b.dose.time))
              || String(a.dose.meds).localeCompare(String(b.dose.meds), undefined, { sensitivity: "base" }))
            .map(({ dose, i }: any) => {
            // "Take as needed" is set on the medication, not scheduled here.
            if (this.asNeededEntry(dose.meds) === dose) return nothing;
            const open = this.editing?.kind === "dose" && this.editing.key === i;
            const time = dose.schedule_type === "prn" ? "" : wallTime(`T${dose.time}`, d.setup?.time_format);
            const inside = membersLine(String(dose.meds || ""), d.groups, resolveAmounts(dose, d.groups));
            return html`<div class="item">
              <div class="item-what">
                <span class="time">${time}</span>
                <span class="name">${dose.meds}
                  ${inside ? html`<span class="meta">${inside}</span>` : nothing}
                  <span class="meta">${scheduleText(dose)}${dose.end_date ? ` until ${dose.end_date}` : ""}</span></span>
              </div>
              ${open
                ? nothing
                : html`<div class="item-actions"><button data-action="edit"
                    aria-label="Edit: ${dose.meds}${time ? `, ${time}` : ""}"
                    @click=${() => this.leave(() => this.editDose(i))}>Edit</button></div>`}
            </div>
            ${open
              ? html`<div class="editor"><h3 tabindex="-1">Edit dose</h3>
                  <div class="meta">Changing the time or the medications starts this dose's history again.</div>
                  ${form()}
                  ${this.formFooter("Save dose", () => this.saveDose(), this.cancelEdit)}
                  ${this.removal("delete-dose", "Delete this dose",
                    `Delete the ${time || "as-needed"} dose (${dose.meds})? Its reminders stop.`,
                    "Delete dose", "Keep dose", () => this.deleteDose(i))}
                </div>`
              : nothing}`;
          })
        : html`<div class="muted">No doses yet.</div>`}
      <div class="meta">For something taken only when needed, turn on "Take as needed" on the medication.</div>
      ${adding
        ? html`<div class="editor"><h3 tabindex="-1">Add a dose</h3>${form()}
            ${this.formFooter("Save dose", () => this.saveDose(), this.cancelEdit)}</div>`
        : html`<div class="item-actions add"><button class="primary" data-action="add"
            @click=${() => this.leave(() => this.editDose(null))}>Add a dose</button></div>`}
    </div>`;
  }

  // --- render: supplies -----------------------------------------------------------------

  /** A refill asks how many came, because it is not always a full supply. */
  private askRefill(supply: any, count: number, unit: string) {
    const med = supply.supply_med;
    const amount = Number(this.refillAmount) || 0;
    const to = supply.supply_refill_add ? count + amount : amount;
    const close = () => { this.confirming = ""; };
    return html`<div class="confirm" role="group" aria-label="Refill ${med}"
        @keydown=${(ev: KeyboardEvent) => { if (ev.key === "Escape") close(); }}>
      <label class="field">How many did you get?
        <input type="number" inputmode="decimal" min="0.25" step="0.25" .value=${String(this.refillAmount)}
          @input=${(ev: any) => { this.refillAmount = Number(ev.target.value); }}></label>
      <div class="meta">${supply.supply_refill_add ? "Added to what is left. " : ""}The count goes
        from ${count} to ${to}${unit}.</div>
      <div class="item-actions">
        <button class="primary" data-action="confirm" ?disabled=${this.busy || amount <= 0}
          @click=${async () => {
            // Read what is in the box now, not what was there at the last render.
            const got = Number(this.refillAmount) || 0;
            const now = supply.supply_refill_add ? count + got : got;
            close();
            if (got <= 0) return;
            await this.run(() => this.ws("supply/refill", { entry_id: this.detail.entry_id, med, amount: got }),
              `${med} refilled: ${now}${unit} on hand`);
          }}>Refill</button>
        <button data-safe data-action="keep" @click=${close}>Cancel</button>
      </div>
    </div>`;
  }

  private renderSupplies() {
    const d = this.detail;
    const e = d.entities || {};
    // A supply belongs to a medication on the list; doses use it up.
    const meds = allMedications(d.doses, d.medications, d.groups).map((m) => m.name);
    const onDose = new Set(doseMedications(d.doses, d.groups));
    const tracked = new Set((d.supplies || []).map((s: any) => s.supply_med));
    const untracked = aToZ(meds.filter((m) => !tracked.has(m)));
    const adding = this.editing?.kind === "supply" && !this.editing.key;
    const schema = [
      { name: "supply_med", required: true, selector: { select: { mode: "dropdown",
        options: this.editing?.key ? [this.editing.key] : untracked } } },
      { name: "supply_units", required: true, selector: NUM(0, 10000) },
      { name: "supply_per_dose", required: true, selector: NUM(0, 99, 0.25) },
      { name: "supply_threshold", required: true, selector: NUM(0, 10000) },
      { name: "supply_refill_to", required: true, selector: NUM(0, 10000) },
      { name: "supply_unit", selector: { text: {} } },
      { name: "supply_refill_add", selector: { boolean: {} } },
      { name: "supply_cost", selector: NUM(0, 100000, 0.01) },
      { name: "supply_refills", selector: NUM(0, 99) },
    ];
    const form = () => this.haForm(schema, this.form, (v) => (this.form = v));
    return html`<div class="card">
      ${(d.supplies || []).length
        ? [...d.supplies].sort((a: any, b: any) =>
            String(a.supply_med).localeCompare(String(b.supply_med), undefined, { sensitivity: "base" })).map((s: any) => {
            const med = s.supply_med;
            const live = this.supplyLive(med);
            const count = live ? Number(live.state) : Number(s.supply_units);
            const low = count <= Number(s.supply_threshold);
            const unit = s.supply_unit ? ` ${s.supply_unit}` : "";
            const open = this.editing?.kind === "supply" && this.editing.key === med;
            const asking = this.confirming === `refill:${med}`;
            const dates = [
              live?.attributes?.last_refill && `Refilled ${live.attributes.last_refill}`,
              live?.attributes?.est_runout_date && `runs out about ${live.attributes.est_runout_date}`,
            ].filter(Boolean).join(" · ");
            return html`<div class="item">
              <div class="item-what">
                <span class="name">${med}
                  <span class="meta">${count}${unit} on hand · warn at ${s.supply_threshold}</span>
                  ${dates ? html`<span class="meta">${dates}</span>` : nothing}
                  ${onDose.has(med) ? nothing
                    : html`<span class="meta">Not on a dose yet, so nothing counts it down.</span>`}</span>
                ${low ? html`<span class="chip missed">Low</span>` : nothing}
              </div>
              ${open ? nothing : asking
                ? this.askRefill(s, count, unit)
                : html`<div class="item-actions">
                    <button class=${low ? "primary grow" : "grow"} data-action="refill" aria-label="Refill: ${med}"
                      @click=${() => {
                        this.refillAmount = Number(s.supply_refill_to) || 0;
                        this.confirming = `refill:${med}`;
                      }}>Refill</button>
                    <button data-action="edit" aria-label="Edit supply: ${med}"
                      @click=${() => this.leave(() => this.editSupply(med))}>Edit</button>
                  </div>`}
            </div>
            ${open
              ? html`<div class="editor"><h3 tabindex="-1">Edit supply</h3>${form()}
                  ${this.formFooter("Save supply", () => this.saveSupply(), this.cancelEdit)}
                  ${this.removal("remove-supply", "Stop tracking this supply",
                    `Stop tracking the supply of ${med}?`, "Stop tracking", "Keep", () => this.deleteSupply(med))}
                </div>`
              : nothing}`;
          })
        : html`<div class="muted">No supplies tracked yet.${meds.length
            ? "" : " Add a medication first: a supply belongs to a medication."}</div>`}
      ${adding
        ? html`<div class="editor"><h3 tabindex="-1">Track a supply</h3>${form()}
            ${this.formFooter("Save supply", () => this.saveSupply(), this.cancelEdit)}</div>`
        : untracked.length
          ? html`<div class="item-actions add"><button class="primary" data-action="add"
              @click=${() => this.leave(() => this.editSupply(null))}>Track a supply</button></div>`
          : nothing}
    </div>`;
  }

  // --- render: medications --------------------------------------------------------------

  private renderMedications() {
    const d = this.detail;
    const details = new Map((d.medications || []).map((m: any) => [m.med_name, m]));
    const meds = allMedications(d.doses, d.medications, d.groups)
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
    const fields = ["full_name", "strength", "brand", "prescribed_for", "dosage"];
    const adding = this.editing?.kind === "medication" && this.editing.key === null;
    // Doctors already entered are offered, so a name is typed once.
    const doctors = [...new Set((d.medications || []).map((m: any) => String(m.prescriber || "").trim())
      .filter(Boolean))];
    const schema = [
      { name: "med_name", required: true, selector: { text: {} } },
      ...fields.map((name) => ({ name, selector: { text: {} } })),
      { name: "prescriber", selector: doctors.length
        ? { select: { mode: "dropdown", custom_value: true, options: doctors } } : { text: {} } },
      { name: "as_needed", selector: { boolean: {} } },
      ...(this.form.as_needed ? [
        { name: "as_needed_amount", selector: NUM(0.25, 99, 0.25) },
        { name: "min_interval_hours", selector: NUM(0, 48, 0.5) },
        { name: "max_per_day", selector: NUM(0, 24) },
      ] : []),
    ];
    const form = () => this.haForm(schema, this.form, (v) => (this.form = v));
    const renaming = this.editing?.kind === "medication" && this.editing.key !== null
      && String(this.form.med_name || "").trim() !== this.editing.key;
    return html`${this.renderGroups()}<div class="card" data-card="medications">
      <h3>Medications</h3>
      ${meds.map(({ name, scheduled }) => {
        const m: any = details.get(name) || {};
        const line = [m.full_name, m.strength, m.brand, m.prescribed_for && `for ${m.prescribed_for}`, m.dosage,
          m.prescriber && `prescribed by ${m.prescriber}`].filter(Boolean).join(" · ");
        const open = this.editing?.kind === "medication" && this.editing.key === name;
        return html`<div class="item">
          <div class="item-what">
            <span class="name">${name}<span class="meta">${line || "No details yet"}</span></span>
            ${this.asNeededEntry(name) ? html`<span class="chip">As needed</span>` : nothing}
            ${scheduled ? nothing
              : html`<span class="chip">${m.stopped ? `Stopped ${m.stopped}` : "Not scheduled"}</span>`}
          </div>
          ${open ? nothing : html`<div class="item-actions"><button data-action="edit" aria-label="Edit: ${name}"
            @click=${() => this.leave(() => this.editMedication(name))}>Edit</button></div>`}
        </div>
        ${open
          ? html`<div class="editor"><h3 tabindex="-1">Details</h3>${form()}
              ${renaming ? html`<div class="meta">Renaming ${name}. Its supply, groups and doses follow the new
                name.</div>` : nothing}
              ${this.formFooter("Save medication", () => this.saveMedication(), this.cancelEdit)}
              ${this.medicationRemoval(name, scheduled)}
            </div>`
          : nothing}`;
      })}
      ${meds.length ? nothing : html`<div class="muted">No medications yet.</div>`}
      ${adding
        ? html`<div class="editor"><h3 tabindex="-1">Add a medication</h3>${form()}
            ${this.formFooter("Save medication", () => this.saveMedication(), this.cancelEdit)}</div>`
        : html`<div class="item-actions add"><button class="primary" data-action="add"
            @click=${() => this.leave(() => this.editMedication(null))}>Add a medication</button></div>`}
    </div>`;
  }

  /** Named sets of medications ("Morning pills") that doses use by name. */
  private renderGroups() {
    const d = this.detail;
    const groups: any[] = d.groups || [];
    const adding = this.editing?.kind === "group" && this.editing.key === null;
    const names = aToZ(allMedications(d.doses, d.medications, groups).map((m) => m.name));
    const schema = (isNew: boolean) => [
      ...(isNew ? [{ name: "name", required: true, selector: { text: {} } }] : []),
      { name: "meds", required: true,
        selector: { select: { multiple: true, custom_value: true, mode: "dropdown", options: names } } },
      ...(this.form.meds || []).map((m: string) => ({ name: AMOUNT + m, selector: NUM(0.25, 99, 0.25) })),
    ];
    const form = (isNew: boolean) => this.haForm(schema(isNew), this.form,
      (v) => (this.form = this.withAmounts(v, v.meds || [])));
    return html`<div class="card" data-card="groups">
      <h3>Groups</h3>
      ${groups.length ? nothing : html`<div class="meta">A group is a named set of medications, like "Morning pills",
        with how many of each. Put the group on a dose and one tap marks them all.</div>`}
      ${[...groups].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" })).map((g) => {
        const used = (d.doses || [])
          .filter((dose: any) => splitMedications(String(dose.meds || "")).includes(g.name)).length;
        const open = this.editing?.kind === "group" && this.editing.key === g.name;
        return html`<div class="item">
          <div class="item-what">
            <span class="name">${g.name}
              <span class="meta">${membersLine(g.name, groups, g.amounts)}</span>
              <span class="meta">${used ? `Used by ${used} dose${used === 1 ? "" : "s"}` : "Not on any dose yet"}</span></span>
          </div>
          ${open ? nothing : html`<div class="item-actions"><button data-action="edit-group"
            aria-label="Edit group: ${g.name}"
            @click=${() => this.leave(() => this.editGroup(g.name))}>Edit</button></div>`}
        </div>
        ${open
          ? html`<div class="editor"><h3 tabindex="-1">Edit ${g.name}</h3>${form(false)}
              ${this.formFooter("Save group", () => this.saveGroup(), this.cancelEdit)}
              ${used
                ? html`<div class="meta removal">Used by ${used} dose${used === 1 ? "" : "s"}. Take it out of
                    ${used === 1 ? "that dose" : "those doses"} on Schedule to delete it.</div>`
                : this.removal("delete-group", "Delete this group",
                    `Delete the group ${g.name}? Its medications stay on the list.`,
                    "Delete group", "Keep", () => this.deleteGroup(g.name))}
            </div>`
          : nothing}`;
      })}
      ${adding
        ? html`<div class="editor"><h3 tabindex="-1">Add a group</h3>${form(true)}
            ${this.formFooter("Save group", () => this.saveGroup(), this.cancelEdit)}</div>`
        : html`<div class="item-actions add"><button data-action="add-group"
            @click=${() => this.leave(() => this.editGroup(null))}>Add a group</button></div>`}
    </div>`;
  }

  /** Stop taking it (details kept) or delete it. Either takes it out of every
   * dose, so the question says how many. */
  private medicationRemoval(name: string, scheduled: boolean) {
    if (this.leaving) return nothing;
    const count = (this.detail.doses || [])
      .filter((d: any) => expandMeds(String(d.meds || ""), this.detail.groups).includes(name)).length;
    const doses = `${count} dose${count === 1 ? "" : "s"}`;
    if (this.confirming === "stop-med") {
      return html`<div class="removal">${this.ask(
        `Stop ${name}? It is taken out of ${doses} and its supply is no longer tracked. Its details are kept, marked stopped.`,
        "Stop taking", "Keep", () => this.deleteMedication(name, true), true)}</div>`;
    }
    if (this.confirming === "remove-med") {
      return html`<div class="removal">${this.ask(
        scheduled
          ? `Delete ${name}? It is taken out of ${doses}, its supply is no longer tracked and its details are deleted.`
          : `Delete ${name} and its details?`,
        "Delete medication", "Keep", () => this.deleteMedication(name), true)}</div>`;
    }
    return html`<div class="removal item-actions">
      ${scheduled ? html`<button data-action="stop"
        @click=${() => { this.confirming = "stop-med"; }}>Stop taking</button>` : nothing}
      <button class="danger" data-action="remove"
        @click=${() => { this.confirming = "remove-med"; }}>Delete</button>
    </div>`;
  }

  // --- render: alerts -------------------------------------------------------------------

  private section(title: string, helper: string, schema: any[], data: any, onChange: (v: any) => void) {
    return html`<section>
      <h3>${title}</h3>
      ${helper ? html`<div class="meta">${helper}</div>` : nothing}
      ${this.haForm(schema, data, onChange)}
    </section>`;
  }

  private deliverySchema(): any[] {
    const delivery: any[] = [
      { name: "delivery", required: true, selector: { select: { mode: "list", options: opts([
        ["live", "On: send reminders to the phone"],
        ["shadow", "Test mode: log reminders, send nothing"],
        ["off", "Off: no reminders"],
      ]) } } },
      { name: "critical", selector: { boolean: {} } },
    ];
    return delivery;
  }

  /** The optional watch. Wrist Assistant also lists the iPhone and its own
   * hub as devices: only a watch can be the watch. */
  private watchSchema(): any[] {
    if (!(this.hass.config?.components || []).includes("wrist_assistant")) return [];
    return [{ name: "watch_device",
      selector: { device: { filter: [{ integration: "wrist_assistant", model: "Apple Watch" }] } } }];
  }

  private watchLabel(): string {
    return LABELS.watch_device;
  }

  /** Where reminders land: the phone (set in Setup, shown here so nobody takes
   * the watch picker for it), an optional watch, and which of the two to use.
   * That last choice is an entity, applied right away, so it can also be
   * switched from a dashboard. */
  private renderSendTo() {
    const d = this.detail;
    const entity = d.entities?.alert_to;
    const state = this.st(entity);
    const choices: string[] = state?.attributes?.options || [];
    const caretakers = (d.settings?.caretakers || []).length;
    const watch = this.watchSchema();
    return html`<section>
      <h3>Send reminders to</h3>
      <div class="row">
        <span>${caretakers
          ? "Phones: each caretaker's (see Pet care)"
          : html`Phone: ${d.setup?.notify || "not set"}`}
          <span class="meta">The phone is not chosen here. ${this.hass.user?.is_admin
            ? "It is \"Who to notify\" in Setup." : "An administrator sets it."}</span></span>
        ${this.hass.user?.is_admin && !caretakers
          ? html`<button data-action="open-setup" @click=${() => this.showTab("setup")}>Change in Setup</button>`
          : nothing}
      </div>
      ${watch.length ? this.haForm(watch, this.alertsForm, (v) => (this.alertsForm = v)) : nothing}
      ${choices.length > 1
        ? html`<div class="row"><span>Use
            <span class="meta">Changes right away. A watch reminder cannot break through silent mode;
              the phone can.</span></span>${this.entitySelect(state, entity, "Send reminders to", TARGETS)}</div>`
        : html`<div class="meta">Phone only.${watch.length
            ? " To also use a watch, choose it above and save; Watch, and Phone and watch, then appear here."
            : " Sending to an Apple Watch needs the Wrist Assistant integration."}</div>`}
    </section>`;
  }

  private renderAlerts() {
    const name = this.detail.patient;
    const set = (v: any) => (this.alertsForm = v);
    const delivery = this.deliverySchema();
    const where = [
      { name: "alert_zones", selector: { entity: { domain: "zone", multiple: true } } },
      { name: "travel_miles", required: true, selector: NUM(5, 2000, 5) },
    ];
    const timing = [
      { name: "nag_interval", required: true, selector: NUM(5, 120, 5) },
      { name: "nag_minutes", required: true, selector: NUM(5, 720, 5) },
    ];
    const stopping = this.detail.settings.delivery === "live" && this.alertsForm.delivery !== "live";
    const places: any[] = this.st(this.detail.entities?.alerts)?.attributes?.places || [];
    return html`<div class="card">
      ${this.section("Delivery", "Whether reminders are sent, and how loudly.", delivery, this.alertsForm, set)}
      ${this.renderSendTo()}
      ${this.section("Where",
        `Reminders repeat while ${name} is at one of these places. Away from them there is one notice, and reminders start on return.`,
        where, this.alertsForm, set)}
      ${this.section("Timing", "How often Pill Watch reminds, and when it gives up.", timing, this.alertsForm, set)}
      ${stopping
        ? html`<div class="strip warn" role="status"><div><strong>! Saving this stops reminders
            reaching ${name}'s phone.</strong></div></div>`
        : nothing}
      ${this.formFooter("Save alerts", () => this.saveAlerts())}
    </div>
    <div class="card">
      <h3>Trip spots</h3>
      <div class="meta">Places saved with "Remind me here". Reminders reach you there as they do at home.
        They clear on their own a day after you are back at a reminder place.</div>
      ${places.length
        ? places.map((p: any, i: number) => html`<div class="item">
            <div class="item-what"><span class="name">${p.name}
              <span class="meta">saved ${String(p.added || "").slice(0, 10)}</span></span></div>
            ${this.confirming === `place:${i}`
              ? this.ask(`Stop reminders at ${p.name}?`, "Stop reminders here", "Keep",
                  () => this.run(() => this.ws("place/remove", { entry_id: this.detail.entry_id, index: i }),
                    `${p.name} removed`), true)
              : html`<div class="item-actions"><button data-action="remove-place" ?disabled=${this.busy}
                  aria-label="Remove ${p.name}" @click=${() => { this.confirming = `place:${i}`; }}>Remove</button></div>`}
          </div>`)
        : html`<div class="muted">No trip spots saved.</div>`}
    </div>`;
  }

  // --- render: pet care and setup -------------------------------------------------------

  private renderPet() {
    const e = this.detail.entities || {};
    const where = this.st(e.whereabouts);
    const schema = [
      { name: "caretakers", selector: { entity: { domain: "person", multiple: true } } },
      { name: "travels_with", selector: { entity: { domain: "person" } } },
    ];
    const name = this.detail.patient;
    const places: Record<string, string> = this.isPet ? {} : { boarded: "Away, cared for elsewhere" };
    return html`<div class="card">
      <div class="meta">Each caretaker gets ${name}'s reminders on their own phone. Whoever is at a reminder place
        gets the repeating ones; if nobody is, everyone gets one notice and the first one back is reminded.
        Caretakers can also manage ${name} here in Pill Watch.</div>
      ${this.haForm(schema, this.petForm, (v) => (this.petForm = v))}
      ${where ? html`<div class="row"><span>Whereabouts
        <span class="meta">Changes right away. ${this.isPet ? "Boarded" : "Away"} pauses every dose.</span></span>
        ${this.entitySelect(where, e.whereabouts, "Whereabouts", places)}</div>` : nothing}
      ${this.formFooter(this.isPet ? "Save pet care" : "Save caretakers", () => this.savePetCare())}
    </div>`;
  }

  private renderSetup() {
    const name = this.detail.patient;
    const set = (v: any) => (this.setupForm = v);
    const f = this.setupForm;
    const about = [{ name: "patient_type", required: true, selector: { select: { mode: "dropdown", options: TYPES } } }];
    const cared = !this.detail.person; // reminded through caretakers, not their own phone
    const notify = [{ name: "notify", required: !cared, selector: { select: { mode: "dropdown", custom_value: true,
      options: this.detail.notify_services || [] } } }];
    const extras = ["pause_switches", "streak"]
      .map((key) => ({ name: key, selector: { boolean: {} } }));
    const display = [
      { name: "time_format", required: true, selector: { select: { mode: "dropdown",
        options: opts([["12h", "12-hour"], ["24h", "24-hour"]]) } } },
      { name: "reset_time", required: true, selector: { time: {} } },
    ];
    const saved = this.detail.setup || {};
    const removing = ["pause_switches", "streak"].filter((k) => saved[k] && !f[k]);
    return html`<div class="card">
      ${this.section(`About ${name}`, "", about, f, set)}
      ${this.section("Who to notify", cared
        ? `${name}'s reminders go to the caretakers (${this.isPet ? "Pet care" : "Caretakers"} tab). This service is only used when none are chosen, and can be left empty.`
        : "", notify, f, set)}
      ${this.section("Extras", "Each one adds controls in Home Assistant. Leave off what you don't use.", extras, f, set)}
      ${this.section("Display", "", display, f, set)}
      ${removing.length
        ? html`<div class="strip warn" role="status"><div><strong>! Saving removes the controls of what you
            turned off.</strong>${removing.includes("pause_switches") ? " Every paused dose is resumed." : ""}</div></div>`
        : nothing}
      ${this.formFooter("Save setup", () => this.saveSetup())}
      <div class="meta removal">To link ${name} to a person and phone, open
        <a href=${CONFIGURE}>Configure in Home Assistant</a>.</div>
    </div>`;
  }

  static styles = css`
    :host {
      display: block;
      min-height: 100dvh;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, sans-serif));
      font-size: 16px;
      line-height: 1.4;
      padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
    }
    .toolbar { display: flex; align-items: center; gap: 8px; padding: 4px 16px 4px 4px; min-height: 56px;
      background: var(--app-header-background-color, var(--primary-color));
      color: var(--app-header-text-color, var(--text-primary-color, #fff)); }
    .toolbar h1 { margin: 0 0 0 8px; font-size: 20px; font-weight: 400; }
    .toolbar .link { color: inherit; font-size: 14px; }
    .spacer { flex: 1; }
    .content { padding: 16px; max-width: 760px; margin: 0 auto; }
    .card { background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px);
      box-shadow: var(--ha-card-box-shadow, 0 1px 3px rgba(0, 0, 0, 0.2)); padding: 16px; margin-bottom: 16px;
      border: var(--ha-card-border-width, 0) solid var(--divider-color); }
    h2 { font-size: 20px; font-weight: 400; }
    h3 { margin: 0 0 4px; font-size: 16px; font-weight: 500; }
    section { margin-bottom: 24px; }
    .muted, .meta { color: var(--secondary-text-color); }
    .meta { font-size: 14px; }
    .name .meta { display: block; }

    /* Rows: what it is, then what you can do. Stacked on a phone. */
    .item { display: flex; flex-direction: column; gap: 12px; padding: 12px 0;
      border-top: 1px solid var(--divider-color); }
    .card > .item:first-child { border-top: 0; padding-top: 0; }
    .item-what { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 8px; align-items: start; }
    .item-what .time { font-weight: 500; grid-column: 1; grid-row: 1; }
    .item-what .chip { grid-column: 2; grid-row: 1; justify-self: end; }
    .item-what .name { grid-column: 1 / -1; overflow-wrap: anywhere; }
    .item-what .time:empty { display: none; }
    .item-what .time:empty ~ .name, .item-what .name:first-child { grid-column: 1; grid-row: 1; }
    .item-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .item-actions .grow { flex: 1; }
    .item-actions.add, .form-actions { margin-top: 16px; }
    .confirm { display: flex; flex-direction: column; gap: 12px; }
    .confirm.guard { margin-top: 16px; }
    .removal { margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--divider-color); }
    .editor { padding: 12px 0 16px; scroll-margin-top: 16px; }
    .editor h3:focus { outline: none; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0;
      flex-wrap: wrap; }
    .row .meta { display: block; }
    @media (min-width: 600px) {
      .item { flex-direction: row; align-items: center; }
      .item-what { flex: 1; grid-template-columns: 84px minmax(0, 1fr) auto; align-items: center; }
      .item-what .name { grid-column: 2; grid-row: 1; }
      .item-what .chip { grid-column: 3; }
      .item-what .time:empty ~ .name, .item-what .name:first-child { grid-column: 1 / span 2; }
      .item-actions .grow { flex: none; }
      .item > .confirm { flex: 1; }
    }

    /* Status chips: the label carries the meaning, the tint supports it. */
    .chips { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .chip { font-size: 14px; padding: 2px 12px; border-radius: 999px; white-space: nowrap;
      background: var(--secondary-background-color); }
    .chip.given { background: color-mix(in srgb, var(--success-color, #43a047) 25%, transparent); }
    .chip.due, .chip.nag { background: color-mix(in srgb, var(--warning-color, #ffa600) 30%, transparent); }
    .chip.missed { background: color-mix(in srgb, var(--error-color, #db4437) 25%, transparent); }
    .chip.upcoming, .chip.notice, .chip.travel { background: color-mix(in srgb, var(--info-color, #039be5) 20%, transparent); }

    /* Reminder state and errors. */
    .state-line { margin-bottom: 12px; font-size: 14px; color: var(--secondary-text-color); }
    .clock { margin: -4px 0 12px; }
    .strip { display: flex; flex-direction: column; gap: 12px; align-items: flex-start; padding: 12px 16px;
      margin-bottom: 16px; border-radius: 8px; }
    .strip.warn { border: 1px solid var(--warning-color, #ffa600);
      background: color-mix(in srgb, var(--warning-color, #ffa600) 30%, transparent); }
    .strip.danger { border: 1px solid var(--error-color, #db4437);
      background: color-mix(in srgb, var(--error-color, #db4437) 25%, transparent); }
    .error { margin-top: 12px; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--error-color, #db4437);
      background: color-mix(in srgb, var(--error-color, #db4437) 25%, transparent); }
    .empty { text-align: center; padding: 48px 16px; color: var(--secondary-text-color); }

    /* People and pets. */
    .list { padding: 0; overflow: hidden; }
    .patient-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; width: 100%; min-height: 64px;
      padding: 12px 16px; border: 0; border-radius: 0; border-top: 1px solid var(--divider-color);
      text-align: left; }
    .patient-row:first-child { border-top: 0; }
    .patient-row .avatar { font-size: 24px; width: 32px; text-align: center; }
    .patient-row .who { display: flex; flex-direction: column; flex: 1; min-width: 140px; }
    .patient-row .chevron { color: var(--secondary-text-color); font-size: 24px; }
    @media (max-width: 599px) {
      .patient-row .chips { order: 3; flex-basis: 100%; padding-left: 44px; }
    }

    /* Tabs scroll sideways; the fade says there are more. */
    .tabs { display: flex; gap: 4px; overflow-x: auto; margin-bottom: 16px; padding-right: 24px;
      border-bottom: 1px solid var(--divider-color); scrollbar-width: none;
      mask-image: linear-gradient(to right, #000 calc(100% - 24px), transparent); }
    .tab { flex: none; border: 0; border-bottom: 2px solid transparent; border-radius: 0; padding: 0 12px; }
    .tab[aria-selected="true"] { border-bottom-color: var(--primary-color); font-weight: 500; }

    /* Buttons: labels always in the text colour, so any theme stays readable. */
    button { font: inherit; font-size: 16px; min-height: 44px; padding: 0 16px; border-radius: 8px; cursor: pointer;
      color: var(--primary-text-color); background-color: transparent;
      border: 1px solid color-mix(in srgb, var(--primary-text-color) 50%, transparent); }
    button.primary { font-weight: 600; border: 2px solid var(--primary-color);
      background-color: color-mix(in srgb, var(--primary-color) 22%, transparent); }
    button.danger { border-color: var(--error-color, #db4437); }
    button.quiet { border-color: transparent; text-decoration: underline; padding: 0 8px; }
    button.icon { border: 0; color: inherit; font-size: 20px; min-width: 44px; padding: 0; }
    button:hover:not(:disabled) { background-image: linear-gradient(
      color-mix(in srgb, var(--primary-text-color) 6%, transparent),
      color-mix(in srgb, var(--primary-text-color) 6%, transparent)); }
    button:disabled { opacity: 0.5; cursor: default; }
    button:focus-visible, select:focus-visible, a:focus-visible { outline: 2px solid var(--primary-color);
      outline-offset: 2px; }
    a { color: inherit; }
    .checks { display: flex; flex-direction: column; }
    .check { display: flex; align-items: center; gap: 12px; min-height: 44px; cursor: pointer; }
    .check input { width: 24px; height: 24px; margin: 0; accent-color: var(--primary-color); }
    .field { display: flex; flex-direction: column; gap: 4px; }
    .field input { min-height: 44px; padding: 0 12px; border-radius: 8px; font: inherit; font-size: 16px;
      max-width: 160px; border: 1px solid color-mix(in srgb, var(--primary-text-color) 50%, transparent);
      background: var(--card-background-color); color: var(--primary-text-color); }
    .field input:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    select { min-height: 44px; padding: 0 8px; border-radius: 8px; font: inherit; font-size: 16px;
      border: 1px solid color-mix(in srgb, var(--primary-text-color) 50%, transparent);
      background: var(--card-background-color); color: var(--primary-text-color); }
  `;
}

// After an update Home Assistant loads the new script into tabs that are
// still open and already have the old panel defined. An element cannot be
// defined twice, so keep the old one working and ask for a refresh.
const TAG = "household-pill-watch-panel";
if (!customElements.get(TAG)) {
  customElements.define(TAG, HouseholdPillWatchPanel);
} else {
  document.querySelector("home-assistant")?.dispatchEvent(new CustomEvent("hass-notification", {
    detail: { message: "Pill Watch was updated. Refresh this page to use the new version.", duration: 0 },
  }));
}

declare global {
  interface HTMLElementTagNameMap {
    "household-pill-watch-panel": HouseholdPillWatchPanel;
  }
}
