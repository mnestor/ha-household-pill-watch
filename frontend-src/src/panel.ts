// Household Pill Watch: the sidebar panel.
//
// One place to see and manage everything after a patient is created: today's
// doses and alerts, the schedule, supplies, medication details, alert settings
// and pet care. The server decides who may manage whom (a user manages their
// own patient and the pets they care for; admins manage everyone).
import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import {
  allMedications,
  doseFormToPayload,
  doseMedications,
  doseStatus,
  doseToForm,
  scheduleText,
  slugify,
  statusCounts,
  supplyFormToPayload,
  typeFields,
  wallTime,
} from "./logic.js";

const API = "household_pill_watch";
const ADD_PATIENT = "/config/integrations/integration/household_pill_watch";
type Tab = "today" | "schedule" | "supplies" | "medications" | "alerts" | "pet";
type Editing = { kind: "dose" | "supply" | "medication"; key: any } | null;

const LABELS: Record<string, string> = {
  time: "Time",
  meds: "Medications",
  med_name: "Medication name",
  schedule_type: "Repeats",
  days: "Days",
  interval_days: "Every N days",
  cycle_on: "Days on",
  cycle_off: "Days off",
  month_days: "Days of the month",
  relative_count: "Doses per day",
  relative_offset_hours: "Hours between doses",
  min_interval_hours: "At least this many hours apart",
  max_per_day: "At most this many a day",
  anchor_date: "Start date",
  end_date: "End date",
  supply_med: "Medication",
  supply_units: "On hand",
  supply_per_dose: "Per dose",
  supply_threshold: "Warn when at or below",
  supply_refill_to: "Refill to",
  supply_unit: "Unit (tablets, ml...)",
  supply_refill_add: "Refill adds instead of setting the count",
  supply_cost: "Cost per unit (0 = don't track)",
  supply_refills: "Refills left on the prescription (0 = don't track)",
  dose_units: "Units used by this dose (0 = the medication's usual amount)",
  ask_units: "Ask for the amount each time",
  full_name: "Full name",
  strength: "Strength",
  brand: "Brand",
  prescribed_for: "Prescribed for",
  dosage: "Dosage instructions",
  delivery: "Delivery",
  critical: "Critical alerts (break through silent mode)",
  nag_minutes: "Latest-dose window (minutes)",
  nag_interval: "Minutes between reminders",
  travel_miles: "Ask \"travelling?\" beyond (miles)",
  alert_zones: "Alert zones",
  watch_device: "Watch (Wrist Assistant)",
  time_format: "Time format",
  reset_time: "Daily reset",
  caretakers: "Caretakers",
  travels_with: "Travels with",
};

const opts = (pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }));
const DAYS = opts([
  ["mon", "Mon"], ["tue", "Tue"], ["wed", "Wed"], ["thu", "Thu"],
  ["fri", "Fri"], ["sat", "Sat"], ["sun", "Sun"],
]);
const NUM = (min: number, max: number, step = 1) => ({ number: { min, max, step, mode: "box" } });

@customElement("household-pill-watch-panel")
export class HouseholdPillWatchPanel extends LitElement {
  @property({ attribute: false }) hass: any;
  @property({ type: Boolean }) narrow = false;
  @property({ attribute: false }) panel: any;

  @state() patients: any[] | null = null;
  @state() detail: any = null;
  @state() tab: Tab = "today";
  @state() editing: Editing = null;
  @state() form: any = {};
  @state() alertsForm: any = {};
  @state() petForm: any = {};
  @state() error = "";
  @state() loadFailed = false;
  @state() busy = false;
  @state() acting = ""; // the entity or item a tap is being applied to

  private _loaded = false;
  private _timer?: number;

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

  // --- data -----------------------------------------------------------------------

  private ws(type: string, data: any = {}): Promise<any> {
    return this.hass.callWS({ type: `${API}/${type}`, ...data });
  }

  async loadPatients(): Promise<void> {
    this.loadFailed = false;
    this.error = "";
    try {
      this.patients = await this.ws("patients");
    } catch (err: any) {
      // A failed load is not "you have nobody to manage": say so, offer a retry.
      this.patients = null;
      this.loadFailed = true;
      this.error = err?.message || "No reply from Home Assistant";
    }
  }

  async openPatient(entryId: string): Promise<void> {
    this.editing = null;
    this.error = "";
    this.tab = "today";
    this.acting = entryId;
    try {
      await this.reloadDetail(entryId);
    } catch (err: any) {
      const name = (this.patients || []).find((p) => p.entry_id === entryId)?.patient || "this patient";
      this.error = `Couldn't open ${name}: ${err?.message || String(err)}. Tap to try again.`;
    } finally {
      this.acting = "";
    }
  }

  private async reloadDetail(entryId = this.detail?.entry_id): Promise<void> {
    const detail = await this.ws("patient", { entry_id: entryId });
    this.detail = detail;
    this.alertsForm = { ...detail.settings, ...detail.reminder };
    this.petForm = {
      caretakers: detail.settings.caretakers || [],
      travels_with: detail.settings.travels_with || "",
    };
  }

  private back(): void {
    this.detail = null;
    this.editing = null;
    this.error = "";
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

  // --- entity helpers -----------------------------------------------------------------

  private st(entityId: string | null | undefined): any {
    return entityId ? this.hass?.states?.[entityId] : undefined;
  }

  private todayDoses(entities: any): any[] {
    return (entities?.dose_switches || [])
      .map((id: string) => this.st(id))
      .filter((s: any) => s && s.attributes.medications !== undefined)
      .filter((s: any) => s.attributes.scheduled_today || s.attributes.schedule_type === "prn")
      .sort((a: any, b: any) =>
        String(a.attributes.scheduled_at || a.attributes.dose_time).localeCompare(
          String(b.attributes.scheduled_at || b.attributes.dose_time),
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

  private refill(supply: any, live: any, buttonId: string): void {
    const now = live ? Number(live.state) : Number(supply.supply_units);
    const to = supply.supply_refill_add ? now + Number(supply.supply_refill_to) : Number(supply.supply_refill_to);
    const unit = supply.supply_unit ? ` ${supply.supply_unit}` : "";
    if (!window.confirm(`Refill ${supply.supply_med}? The count goes from ${now} to ${to}${unit}.`)) return;
    this.act("button", "press", buttonId, `${supply.supply_med} refilled to ${to}${unit}`);
  }

  async remindHere(): Promise<void> {
    let name = "";
    await this.run(async () => {
      const result = await this.ws("place/add", { entry_id: this.detail.entry_id });
      name = result?.place?.name || "this spot";
    }, "");
    if (name) this.toast(`Saved "${name}". Alerts now reach you here.`);
  }

  async removePlace(index: number, name: string): Promise<void> {
    if (!window.confirm(`Stop alerting at ${name}?`)) return;
    await this.run(() => this.ws("place/remove", { entry_id: this.detail.entry_id, index }), `${name} removed`);
  }

  // --- editors ------------------------------------------------------------------------

  editDose(index: number | null): void {
    this.error = "";
    this.editing = { kind: "dose", key: index };
    this.form =
      index === null
        ? { time: "08:00", meds: [], schedule_type: "weekdays", days: DAYS.map((d) => d.value) }
        : doseToForm(this.detail.doses[index]);
  }

  async saveDose(): Promise<void> {
    const msg: any = { entry_id: this.detail.entry_id, dose: doseFormToPayload(this.form) };
    if (this.editing?.key !== null && this.editing?.key !== undefined) msg.index = this.editing.key;
    const ok = await this.run(() => this.ws("dose/save", msg), "Dose saved");
    if (ok) {
      this.editing = null;
      await this.reloadDetail();
    }
  }

  async deleteDose(index: number): Promise<void> {
    const dose = this.detail.doses[index];
    if (!window.confirm(`Delete the ${dose.time} dose (${dose.meds})?`)) return;
    if (await this.run(() => this.ws("dose/remove", { entry_id: this.detail.entry_id, index }), "Dose deleted")) {
      await this.reloadDetail();
    }
  }

  editSupply(med: string | null): void {
    this.error = "";
    this.editing = { kind: "supply", key: med };
    const existing = (this.detail.supplies || []).find((s: any) => s.supply_med === med);
    this.form = existing
      ? { ...existing }
      : { supply_med: "", supply_units: 30, supply_per_dose: 1, supply_threshold: 7, supply_refill_to: 30,
          supply_cost: 0, supply_refills: 0 };
  }

  async saveSupply(): Promise<void> {
    const ok = await this.run(
      () => this.ws("supply/save", { entry_id: this.detail.entry_id, supply: supplyFormToPayload(this.form) }),
      "Supply saved",
    );
    if (ok) {
      this.editing = null;
      await this.reloadDetail();
    }
  }

  async deleteSupply(med: string): Promise<void> {
    if (!window.confirm(`Stop tracking the supply of ${med}?`)) return;
    if (await this.run(() => this.ws("supply/remove", { entry_id: this.detail.entry_id, med }), "Supply removed")) {
      await this.reloadDetail();
    }
  }

  editMedication(name: string | null): void {
    this.error = "";
    this.editing = { kind: "medication", key: name };
    const existing = (this.detail.medications || []).find((m: any) => m.med_name === name);
    this.form = { ...(existing || {}), med_name: name ?? "" };
  }

  async saveMedication(): Promise<void> {
    const medication = { ...this.form, med_name: String(this.form.med_name || "").trim() };
    const ok = await this.run(
      () => this.ws("medication/save", { entry_id: this.detail.entry_id, medication }),
      "Medication saved",
    );
    if (ok) {
      this.editing = null;
      await this.reloadDetail();
    }
  }

  async deleteMedication(name: string): Promise<void> {
    if (!window.confirm(`Remove ${name} from the medication list?`)) return;
    const ok = await this.run(
      () => this.ws("medication/remove", { entry_id: this.detail.entry_id, name }),
      "Medication removed",
    );
    if (ok) await this.reloadDetail();
  }

  async saveAlerts(): Promise<void> {
    const f = this.alertsForm;
    const settings: any = {
      delivery: f.delivery,
      critical: Boolean(f.critical),
      travel_miles: Number(f.travel_miles),
      alert_zones: f.alert_zones && f.alert_zones.length ? f.alert_zones : ["zone.home"],
    };
    if (f.watch_device !== undefined) settings.watch_device = f.watch_device || null;
    const reminder = {
      nag_minutes: Number(f.nag_minutes),
      nag_interval: Number(f.nag_interval),
      time_format: f.time_format,
      reset_time: String(f.reset_time || "00:01").slice(0, 5),
    };
    const id = this.detail.entry_id;
    const ok = await this.run(async () => {
      await this.ws("settings/update", { entry_id: id, settings });
      await this.ws("reminder/save", { entry_id: id, reminder });
    }, "Alert settings saved");
    if (ok) await this.reloadDetail();
  }

  async savePetCare(): Promise<void> {
    const settings = {
      caretakers: this.petForm.caretakers || [],
      travels_with: this.petForm.travels_with || null,
    };
    const ok = await this.run(
      () => this.ws("settings/update", { entry_id: this.detail.entry_id, settings }),
      "Pet care saved",
    );
    if (ok) await this.reloadDetail();
  }

  // --- render ---------------------------------------------------------------------------

  render() {
    if (!this.hass) return nothing;
    return html`
      <div class="toolbar">
        ${this.detail
          ? html`<button class="icon" @click=${this.back} title="All patients" aria-label="All patients">←</button>
              <h1>${this.detail.patient}</h1>`
          : html`<h1>Pill Watch</h1>`}
        <span class="spacer"></span>
        ${this.hass.user?.is_admin
          ? html`<a class="link" href=${ADD_PATIENT}>Add a person or pet</a>`
          : nothing}
      </div>
      <div class="content">
        ${this.error && !this.loadFailed && !this.errorIsInline()
          ? html`<div class="error banner" role="alert">${this.error}</div>` : nothing}
        ${this.detail ? this.renderPatient() : this.renderOverview()}
      </div>
    `;
  }

  /** Editors and the settings forms show the error beside their Save button. */
  private errorIsInline(): boolean {
    return Boolean(this.detail) && (this.editing !== null || this.tab === "alerts" || this.tab === "pet");
  }

  private inlineError() {
    return this.error ? html`<div class="error" role="alert">${this.error}</div>` : nothing;
  }

  private renderOverview() {
    if (this.loadFailed) {
      return html`<div class="empty" role="alert">
        <h2>Couldn't load Pill Watch</h2>
        <p>${this.error}</p>
        <button data-action="retry" @click=${() => this.loadPatients()}>Try again</button>
      </div>`;
    }
    if (this.patients === null) return html`<div class="empty">Loading…</div>`;
    if (!this.patients.length) {
      return html`<div class="empty">
        <h2>No patients you can manage yet</h2>
        <p>Add a person or pet in <a href=${ADD_PATIENT}>Settings → Devices &amp; services</a>.
          A person you are linked to (or a pet you care for) then shows up here.</p>
      </div>`;
    }
    const now = Date.now();
    const icons: Record<string, string> = {
      person: "🧑", dog: "🐕", cat: "🐈", bird: "🐦", rabbit: "🐇", other: "🐾",
    };
    return html`<div class="card patient-list">
      ${this.patients.map((p) => {
        const doses = this.todayDoses(p.entities);
        const counts = statusCounts(doses, now);
        const alerts = this.st(p.entities?.alerts);
        const local = this.st(p.entities?.local_time);
        const next = doses.find((s: any) => doseStatus(s, now).key === "upcoming");
        const nextTime = next ? wallTime(next.attributes.scheduled_at, next.attributes.time_format) : "";
        return html`<button class="patient-row" ?disabled=${this.acting === p.entry_id}
            @click=${() => this.openPatient(p.entry_id)}>
          <span class="avatar">${icons[p.patient_type] || icons.other}</span>
          <span class="who">
            <strong>${p.patient}</strong>
            <span class="muted small">${p.patient_type === "person" ? "Person" : p.patient_type}${
              local ? html` · ${local.state}` : nothing}</span>
          </span>
          <span class="chips">
            ${(["missed", "due", "upcoming", "given", "skipped"] as const).map((k) =>
              counts[k] ? html`<span class="chip ${k}">${counts[k]} ${k}</span>` : nothing,
            )}
            ${doses.length ? nothing : html`<span class="muted small">No doses today</span>`}
          </span>
          <span class="when muted small">
            ${nextTime ? html`<span>Next ${nextTime}</span>` : nothing}
            ${alerts ? html`<span>Alerts ${alerts.state}</span>` : nothing}
          </span>
          <span class="chevron">›</span>
        </button>`;
      })}
    </div>`;
  }

  private renderPatient() {
    const d = this.detail;
    const tabs: [Tab, string][] = [
      ["today", "Today"],
      ["schedule", "Schedule"],
      ["supplies", "Supplies"],
      ["medications", "Medications"],
      ["alerts", "Alerts"],
    ];
    if (d.patient_type !== "person") tabs.push(["pet", "Pet care"]);
    return html`
      <nav class="tabs">
        ${tabs.map(([key, label]) => html`<button class=${this.tab === key ? "tab active" : "tab"}
          @click=${() => { this.tab = key; this.editing = null; this.error = ""; }}>${label}</button>`)}
      </nav>
      ${this.tab === "today" ? this.renderToday() : nothing}
      ${this.tab === "schedule" ? this.renderSchedule() : nothing}
      ${this.tab === "supplies" ? this.renderSupplies() : nothing}
      ${this.tab === "medications" ? this.renderMedications() : nothing}
      ${this.tab === "alerts" ? this.renderAlerts() : nothing}
      ${this.tab === "pet" ? this.renderPet() : nothing}
    `;
  }

  private renderToday() {
    const e = this.detail.entities || {};
    const now = Date.now();
    const doses = this.todayDoses(e);
    const alerts = this.st(e.alerts);
    const local = this.st(e.local_time);
    const zone = this.st(e.time_zone);
    const skipNext = this.st(e.skip_next);
    const alertTo = this.st(e.alert_to);
    const a = alerts?.attributes || {};
    const where = a.travelling
      ? `Travelling, ${a.miles_from_last_zone ?? "?"} mi from home`
      : a.in_zone ? `At ${a.closest_zone || "home"}` : `Away (closest: ${a.closest_zone || "home"})`;
    return html`
      <div class="card">
        <div class="muted">${local ? `${local.state}${zone ? ` · ${zone.state}` : ""}` : ""}
          ${alerts ? html` · Alerts ${alerts.state} · ${where}` : nothing}</div>
        ${doses.length
          ? doses.map((s: any) => {
              const status = doseStatus(s, now);
              const time = s.attributes.scheduled_at
                ? wallTime(s.attributes.scheduled_at, s.attributes.time_format)
                : s.attributes.dose_time;
              return html`<div class="dose">
                <span class="time">${time}</span>
                <span class="meds">${s.attributes.medications}</span>
                <span class="chip ${status.key}">${status.label}</span>
                ${status.key === "given"
                  ? html`<button class="flat" data-action="undo" ?disabled=${this.acting === s.entity_id}
                      @click=${() => this.act("switch", "turn_off", s.entity_id, "Marked not taken")}>Undo</button>`
                  : status.key === "skipped"
                    ? html`<button class="flat" data-action="unskip" ?disabled=${this.acting === s.entity_id}
                        @click=${() => this.act(API, "unskip_today", s.entity_id, "Skip undone")}>Undo</button>`
                    : status.key === "paused"
                      ? nothing
                      : html`<button data-action="taken" ?disabled=${this.acting === s.entity_id}
                            @click=${() => this.act("switch", "turn_on", s.entity_id, "Marked taken")}>Taken</button>
                          <button class="flat" data-action="skip" ?disabled=${this.acting === s.entity_id}
                            @click=${() => this.act(API, "skip_today", s.entity_id, "Skipped for today")}>Skip</button>`}
              </div>`;
            })
          : html`<div class="muted">No doses today.</div>`}
      </div>
      <div class="card">
        <h3>Controls</h3>
        ${skipNext
          ? html`<div class="row"><span>Skip next dose${skipNext.attributes.target_dose_time
              ? ` (${skipNext.attributes.target_dose_time})` : ""}</span>
              <button class="flat" ?disabled=${this.acting === e.skip_next}
                @click=${() => this.act("switch", "toggle", e.skip_next,
                  skipNext.state === "on" ? "Next dose back on" : "Next dose will be skipped")}>
                ${skipNext.state === "on" ? "Cancel skip" : "Skip next"}</button></div>`
          : nothing}
        ${alertTo
          ? html`<div class="row"><span>Alert to</span>${this.entitySelect(alertTo, e.alert_to, "Alert to")}</div>`
          : nothing}
        ${e.remind_me_here
          ? html`<div class="row"><span>Get alerts at this spot</span>
              <button class="flat" data-action="remind-here" ?disabled=${this.busy}
                @click=${() => this.remindHere()}>Remind me here</button></div>`
          : nothing}
      </div>
      <div class="card">
        <h3>Recent alerts</h3>
        ${(a.recent || []).length
          ? (a.recent || []).map((r: any) => html`<div class="row small">
              <span>${wallTime(r.time, "12h")} · ${this.st(r.dose)?.attributes?.medications || r.dose}</span>
              <span class="chip ${r.kind}">${r.kind}${r.in_zone ? "" : " (away)"}</span></div>`)
          : html`<div class="muted">No alerts yet.</div>`}
      </div>
    `;
  }

  private entitySelect(state: any, entityId: string, label: string) {
    return html`<select aria-label=${label} @change=${(ev: any) =>
      this.act("select", "select_option", entityId, `${label} changed`, { option: ev.target.value })}>
      ${(state.attributes.options || []).map((o: string) =>
        html`<option value=${o} ?selected=${o === state.state}>${o}</option>`)}
    </select>`;
  }

  private haForm(schema: any[], data: any, onChange: (v: any) => void) {
    return html`<ha-form .hass=${this.hass} .data=${data} .schema=${schema}
      .computeLabel=${(s: any) => LABELS[s.name] || s.name}
      @value-changed=${(ev: any) => onChange({ ...ev.detail.value })}></ha-form>`;
  }

  private editorButtons(save: () => void) {
    return html`${this.inlineError()}
      <div class="actions">
        <button class="flat" @click=${() => { this.editing = null; this.error = ""; }}>Cancel</button>
        <button ?disabled=${this.busy} @click=${save}>Save</button>
      </div>`;
  }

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
        selector: { select: { multiple: true, custom_value: true, mode: "dropdown",
          options: allMedications(this.detail.doses, this.detail.medications).map((m) => m.name) } },
      },
      {
        name: "schedule_type", required: true,
        selector: { select: { mode: "dropdown", options: opts([
          ["weekdays", "On days of the week"], ["interval", "Every N days"],
          ["cycle", "On/off cycle"], ["monthly", "Monthly"],
          ["relative", "Several a day, timed from the last"], ["prn", "As needed"],
        ]) } },
      },
      ...typeFields(this.form.schedule_type).map((k) => all[k]),
      { name: "dose_units", selector: NUM(0, 99, 0.25) },
      ...(this.form.schedule_type === "relative" ? [] : [{ name: "ask_units", selector: { boolean: {} } }]),
    ];
  }

  private renderSchedule() {
    const d = this.detail;
    return html`<div class="card">
      ${(d.doses || []).length
        ? d.doses.map((dose: any, i: number) => html`<div class="dose">
            <span class="time">${dose.schedule_type === "prn" ? "—" : wallTime(`T${dose.time}`, d.reminder.time_format)}</span>
            <span class="meds">${dose.meds}<br><span class="muted small">${scheduleText(dose)}${dose.end_date ? ` until ${dose.end_date}` : ""}</span></span>
            <button class="flat" @click=${() => this.editDose(i)}>Edit</button>
            <button class="flat danger" @click=${() => this.deleteDose(i)}>Delete</button>
          </div>`)
        : html`<div class="muted">No doses yet.</div>`}
      ${this.editing?.kind === "dose"
        ? html`<div class="editor"><h3>${this.editing.key === null ? "Add a dose" : "Edit dose"}</h3>
            ${this.haForm(this.doseSchema(), this.form, (v) => (this.form = v))}
            ${this.editorButtons(() => this.saveDose())}</div>`
        : html`<div class="actions"><button @click=${() => this.editDose(null)}>Add a dose</button></div>`}
    </div>`;
  }

  private renderSupplies() {
    const d = this.detail;
    const e = d.entities || {};
    const meds = doseMedications(d.doses);
    const tracked = new Set((d.supplies || []).map((s: any) => s.supply_med));
    const untracked = meds.filter((m) => !tracked.has(m));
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
    return html`<div class="card">
      ${(d.supplies || []).length
        ? d.supplies.map((s: any) => {
            const slug = slugify(s.supply_med);
            const live = this.st(e.supplies?.[slug]);
            const refill = e.refill_buttons?.[slug];
            const low = live && Number(live.state) <= Number(s.supply_threshold);
            return html`<div class="dose">
              <span class="meds">${s.supply_med}<br><span class="muted small">
                ${live ? live.state : s.supply_units} ${s.supply_unit || "on hand"} · warn at ${s.supply_threshold}</span></span>
              ${low ? html`<span class="chip missed">Low</span>` : nothing}
              ${refill ? html`<button class="flat" data-action="refill" ?disabled=${this.acting === refill}
                @click=${() => this.refill(s, live, refill)}>Refill</button>` : nothing}
              <button class="flat" @click=${() => this.editSupply(s.supply_med)}>Edit</button>
              <button class="flat danger" @click=${() => this.deleteSupply(s.supply_med)}>Remove</button>
            </div>`;
          })
        : html`<div class="muted">No supplies tracked yet.</div>`}
      ${this.editing?.kind === "supply"
        ? html`<div class="editor"><h3>${this.editing.key ? "Edit supply" : "Track a supply"}</h3>
            ${this.haForm(schema, this.form, (v) => (this.form = v))}
            ${this.editorButtons(() => this.saveSupply())}</div>`
        : untracked.length
          ? html`<div class="actions"><button @click=${() => this.editSupply(null)}>Track a supply</button></div>`
          : nothing}
    </div>`;
  }

  private renderMedications() {
    const d = this.detail;
    const details = new Map((d.medications || []).map((m: any) => [m.med_name, m]));
    const meds = allMedications(d.doses, d.medications);
    const fields = ["full_name", "strength", "brand", "prescribed_for", "dosage"];
    const adding = this.editing?.kind === "medication" && this.editing.key === null;
    const schema = [
      ...(adding ? [{ name: "med_name", required: true, selector: { text: {} } }] : []),
      ...fields.map((name) => ({ name, selector: { text: {} } })),
    ];
    return html`<div class="card">
      ${meds.map(({ name, scheduled }) => {
        const m: any = details.get(name) || {};
        const line = [m.full_name, m.strength, m.brand, m.prescribed_for && `for ${m.prescribed_for}`, m.dosage]
          .filter(Boolean).join(" · ");
        return html`<div class="dose">
          <span class="meds">${name}<br><span class="muted small">${line || "No details yet"}</span></span>
          ${scheduled ? nothing : html`<span class="chip">Not scheduled</span>`}
          <button class="flat" @click=${() => this.editMedication(name)}>Edit</button>
          ${scheduled ? nothing
            : html`<button class="flat danger" @click=${() => this.deleteMedication(name)}>Remove</button>`}
        </div>`;
      })}
      ${meds.length ? nothing : html`<div class="muted">No medications yet.</div>`}
      ${this.editing?.kind === "medication"
        ? html`<div class="editor"><h3>${adding ? "Add a medication" : this.editing.key}</h3>
            ${this.haForm(schema, this.form, (v) =>
              (this.form = adding ? v : { ...v, med_name: this.editing?.key }))}
            ${this.editorButtons(() => this.saveMedication())}</div>`
        : html`<div class="actions"><button @click=${() => this.editMedication(null)}>Add medication</button></div>`}
    </div>`;
  }

  private renderAlerts() {
    const hasWatch = (this.hass.config?.components || []).includes("wrist_assistant");
    const schema: any[] = [
      { name: "delivery", required: true, selector: { select: { mode: "list", options: opts([
        ["off", "Off"], ["shadow", "Shadow (record only, send nothing)"], ["live", "Live (send to the phone)"],
      ]) } } },
      { name: "critical", selector: { boolean: {} } },
      { name: "alert_zones", selector: { entity: { domain: "zone", multiple: true } } },
      { name: "nag_minutes", required: true, selector: NUM(5, 720, 5) },
      { name: "nag_interval", required: true, selector: NUM(5, 120, 5) },
      { name: "travel_miles", required: true, selector: NUM(5, 2000, 5) },
      { name: "time_format", required: true, selector: { select: { mode: "dropdown",
        options: opts([["12h", "12-hour"], ["24h", "24-hour"]]) } } },
      { name: "reset_time", required: true, selector: { time: {} } },
    ];
    if (hasWatch) {
      schema.push({ name: "watch_device", selector: { device: { integration: "wrist_assistant" } } });
    }
    const places: any[] = this.st(this.detail.entities?.alerts)?.attributes?.places || [];
    return html`<div class="card">
      ${this.haForm(schema, this.alertsForm, (v) => (this.alertsForm = v))}
      ${this.inlineError()}
      <div class="actions"><button ?disabled=${this.busy} @click=${() => this.saveAlerts()}>Save</button></div>
    </div>
    <div class="card">
      <h3>Trip spots</h3>
      <div class="muted small">Places saved with "Remind me here". Alerts reach you there as they do at home.
        They clear on their own a day after you are back in an alert zone.</div>
      ${places.length
        ? places.map((p: any, i: number) => html`<div class="row">
            <span>${p.name}<span class="muted small"> · saved ${String(p.added || "").slice(0, 10)}</span></span>
            <button class="flat danger" data-action="remove-place" ?disabled=${this.busy}
              @click=${() => this.removePlace(i, p.name)}>Remove</button></div>`)
        : html`<div class="muted">No trip spots saved.</div>`}
    </div>`;
  }

  private renderPet() {
    const e = this.detail.entities || {};
    const where = this.st(e.whereabouts);
    const schema = [
      { name: "caretakers", selector: { entity: { domain: "person", multiple: true } } },
      { name: "travels_with", selector: { entity: { domain: "person" } } },
    ];
    return html`<div class="card">
      ${where ? html`<div class="row"><span>Whereabouts</span>${this.entitySelect(where, e.whereabouts, "Whereabouts")}</div>` : nothing}
      ${this.haForm(schema, this.petForm, (v) => (this.petForm = v))}
      ${this.inlineError()}
      <div class="actions"><button ?disabled=${this.busy} @click=${() => this.savePetCare()}>Save</button></div>
    </div>`;
  }

  static styles = css`
    :host {
      display: block;
      min-height: 100vh;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, sans-serif));
      padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
    }
    .toolbar { display: flex; align-items: center; gap: 12px; padding: 12px 16px;
      background: var(--app-header-background-color, var(--primary-color));
      color: var(--app-header-text-color, var(--text-primary-color, #fff)); }
    .toolbar h1 { margin: 0; font-size: 20px; font-weight: 400; }
    .toolbar .link { color: inherit; opacity: 0.9; }
    .spacer { flex: 1; }
    .content { padding: 16px; max-width: 1100px; margin: 0 auto; }
    .grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
    .card { background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px);
      box-shadow: var(--ha-card-box-shadow, 0 1px 3px rgba(0, 0, 0, 0.2)); padding: 16px; margin-bottom: 16px;
      border: var(--ha-card-border-width, 0) solid var(--divider-color); }
    .patient-list { padding: 0; overflow: hidden; }
    .patient-row { display: flex; align-items: center; gap: 12px; width: 100%; padding: 14px 16px;
      background: none; color: inherit; border: 0; border-radius: 0; border-top: 1px solid var(--divider-color);
      text-align: left; font: inherit; cursor: pointer; }
    .patient-row:first-child { border-top: 0; }
    .patient-row:hover { background: var(--secondary-background-color); }
    .patient-row .avatar { font-size: 24px; width: 32px; text-align: center; }
    .patient-row .who { display: flex; flex-direction: column; min-width: 140px; }
    .patient-row .chips { flex: 1; margin: 0; }
    .patient-row .when { display: flex; flex-direction: column; align-items: flex-end; white-space: nowrap; }
    .patient-row .chevron { color: var(--secondary-text-color); font-size: 22px; }
    @media (max-width: 600px) {
      .patient-row { flex-wrap: wrap; }
      .patient-row .chips { order: 3; flex-basis: 100%; padding-left: 44px; }
    }
    h2 { font-weight: 400; } h3 { margin: 0 0 8px; font-size: 16px; font-weight: 500; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 0; }
    .dose { display: flex; align-items: center; gap: 8px; padding: 10px 0; border-top: 1px solid var(--divider-color); }
    .dose:first-of-type { border-top: 0; }
    .time { width: 76px; font-weight: 500; }
    .meds { flex: 1; }
    .muted { color: var(--secondary-text-color); } .small { font-size: 13px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
    .chip { font-size: 12px; padding: 2px 10px; border-radius: 12px; background: var(--secondary-background-color); }
    .chip.given { background: color-mix(in srgb, var(--success-color, #4caf50) 25%, transparent); }
    .chip.due, .chip.nag { background: color-mix(in srgb, var(--warning-color, #ff9800) 30%, transparent); }
    .chip.missed { background: color-mix(in srgb, var(--error-color, #f44336) 25%, transparent); }
    .chip.upcoming, .chip.notice, .chip.travel { background: color-mix(in srgb, var(--info-color, #2196f3) 20%, transparent); }
    .tabs { display: flex; gap: 4px; overflow-x: auto; margin-bottom: 16px; border-bottom: 1px solid var(--divider-color); }
    .tab { background: none; border: 0; border-bottom: 2px solid transparent; padding: 10px 14px; cursor: pointer;
      color: var(--secondary-text-color); font: inherit; }
    .tab.active { color: var(--primary-color); border-bottom-color: var(--primary-color); }
    button { background: var(--primary-color); color: var(--text-primary-color, #fff); border: 0; border-radius: 8px;
      padding: 8px 14px; cursor: pointer; font: inherit; font-size: 14px; }
    button.flat { background: none; color: var(--primary-color); padding: 6px 8px; }
    button.flat.danger { color: var(--error-color, #f44336); }
    button.icon { background: none; color: inherit; font-size: 20px; padding: 4px 8px; }
    button:disabled { opacity: 0.5; cursor: default; }
    .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }
    .editor { border-top: 1px solid var(--divider-color); margin-top: 12px; padding-top: 12px; }
    .error { color: var(--error-color, #f44336); margin-top: 8px; }
    .error.banner { margin: 0 0 16px; padding: 12px 16px; border-radius: 8px;
      border: 1px solid var(--error-color, #f44336);
      background: color-mix(in srgb, var(--error-color, #f44336) 10%, transparent); }
    .empty { text-align: center; padding: 48px 16px; color: var(--secondary-text-color); }
    select { padding: 6px; border-radius: 6px; font: inherit; font-size: 16px; background: var(--card-background-color); color: var(--primary-text-color); }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "household-pill-watch-panel": HouseholdPillWatchPanel;
  }
}
