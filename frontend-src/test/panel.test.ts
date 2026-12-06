import { expect, fixture, html } from "@open-wc/testing";
import "../src/panel.js";
import { DETAIL, PATIENT, mockHass, sonaStates } from "./mock-hass.js";

const API = "household_pill_watch";
const SWITCH = "switch.sonia_8_00_am_vitamin_d";
const CAT = { ...PATIENT, entry_id: "e-cat", patient: "Whiskers", patient_type: "cat",
  entities: { ...PATIENT.entities, dose_switches: [] } };
const ADMIN = { name: "Mike", is_admin: true };

const tick = () => new Promise((r) => setTimeout(r, 0));

async function mount(handlers: Record<string, any>, states = sonaStates(), user?: any) {
  const mock = mockHass(handlers, states, user);
  const el: any = await fixture(html`<household-pill-watch-panel .hass=${mock.hass}></household-pill-watch-panel>`);
  await el.updateComplete;
  await tick();
  await tick();
  await el.updateComplete;
  return { el, ...mock };
}

/** One person to manage: the panel opens straight on their Today. */
const one = (extra: Record<string, any> = {}, states = sonaStates(), user?: any, detail: any = DETAIL) =>
  mount({ [`${API}/patients`]: [PATIENT], [`${API}/patient`]: detail, ...extra }, states, user);

const text = (el: any) => el.shadowRoot.textContent.replace(/\s+/g, " ");
const q = (el: any, sel: string) => el.shadowRoot.querySelector(sel);
const act = (el: any, name: string) => q(el, `[data-action='${name}']`);
async function click(el: any, sel: string) {
  q(el, sel).click();
  await tick();
  await el.updateComplete;
}
async function goto(el: any, tab: string) {
  el.tab = tab;
  await el.updateComplete;
}

describe("Pill Watch panel: who you land on", () => {
  it("opens the only person directly: no list, no back arrow", async () => {
    const { el, sent } = await one();
    expect(sent.at(-1)).to.deep.include({ type: `${API}/patient`, entry_id: "e-sonia" });
    expect(q(el, ".patient-row")).to.equal(null);
    expect(act(el, "back")).to.equal(null);
    expect(text(el)).to.contain("Vitamin D");
  });

  it("lists several people and pets, one row each, and opens the one tapped", async () => {
    const { el, sent } = await mount({ [`${API}/patients`]: [PATIENT, CAT], [`${API}/patient`]: DETAIL });
    const rows = el.shadowRoot.querySelectorAll(".patient-row");
    expect(rows.length).to.equal(2);
    expect(rows[0].textContent).to.contain("Sonia");
    expect(rows[0].textContent).to.contain("1 due");
    expect(rows[1].textContent).to.contain("Whiskers");
    expect(rows[1].textContent).to.contain("No doses today");
    rows[0].click();
    await tick();
    await el.updateComplete;
    expect(sent.at(-1)).to.deep.include({ type: `${API}/patient`, entry_id: "e-sonia" });
    expect(act(el, "back")).to.exist;
  });

  it("says in the list when each one's next dose is, today or later", async () => {
    const states = sonaStates();
    const dose = (id: string, attributes: any, state = "off") => {
      states[id] = { entity_id: id, state, attributes: { medications: "x", time_format: "12h", ...attributes } };
    };
    // Sonia: this morning's is due now (not "next"); tonight's is the next one.
    dose("switch.s_eve", { scheduled_today: true, dose_time: "20:00", scheduled_at: "2099-11-28T20:00:00-05:00",
      next_due_in_days: 0, next_due_date: "2026-11-28" });
    // The cat: today's is given; a weekday dose comes Monday, a daily one tomorrow at 9.
    dose("switch.c_day", { scheduled_today: true, dose_time: "09:00", scheduled_at: "2026-11-28T09:00:00-05:00",
      next_due_in_days: 1, next_due_date: "2026-11-29" }, "on");
    dose("switch.c_week", { scheduled_today: false, dose_time: "08:00", next_due_in_days: 2, next_due_date: "2026-11-30" });
    const sonia = { ...PATIENT, entities: { ...PATIENT.entities, dose_switches: [SWITCH, "switch.s_eve"] } };
    const cat = { ...CAT, entities: { ...CAT.entities, dose_switches: ["switch.c_day", "switch.c_week"] } };
    const { el } = await mount({ [`${API}/patients`]: [sonia, cat] }, states);
    const rows = [...el.shadowRoot.querySelectorAll(".patient-row")].map((r: any) => r.textContent.replace(/\s+/g, " "));
    expect(rows[0]).to.contain("next: today, 8:00 PM");
    expect(rows[1]).to.contain("next: tomorrow, 9:00 AM");
    expect(rows[1]).not.to.contain("Monday");
  });

  it("says in the list when someone's reminders are not being sent", async () => {
    const { el } = await mount({ [`${API}/patients`]: [PATIENT, CAT] });
    expect(q(el, ".patient-row").textContent).to.contain("Test mode");
  });

  it("says nobody is set up yet, in plain words", async () => {
    const { el } = await mount({ [`${API}/patients`]: [] });
    expect(text(el)).to.contain("No one to manage yet");
    expect(text(el)).not.to.contain("patient");
  });

  it("says the load failed, instead of claiming nobody is set up, and can retry", async () => {
    let fail = true;
    const { el } = await mount({
      [`${API}/patients`]: () => (fail ? new Error("offline") : [PATIENT]), [`${API}/patient`]: DETAIL });
    expect(text(el)).to.contain("Couldn't load Pill Watch");
    expect(text(el)).not.to.contain("No one to manage yet");
    fail = false;
    await click(el, "[data-action='retry']");
    await tick();
    await el.updateComplete;
    expect(text(el)).to.contain("Vitamin D");
  });

  it("shows why the only person could not be opened, never a one-row list", async () => {
    const { el } = await mount({ [`${API}/patients`]: [PATIENT], [`${API}/patient`]: () => new Error("gone") });
    expect(text(el)).to.contain("gone");
    expect(q(el, ".patient-row")).to.equal(null);
    expect(act(el, "retry")).to.exist;
  });
});

describe("Pill Watch panel: today", () => {
  it("makes the due dose the one filled button and marks it taken", async () => {
    const states = sonaStates();
    states["switch.sonia_8_00_pm_magnesium"] = {
      entity_id: "switch.sonia_8_00_pm_magnesium", state: "off",
      attributes: { medications: "Magnesium", scheduled_today: true,
        scheduled_at: "2099-11-28T20:00:00-05:00", time_format: "12h" },
    };
    const detail = { ...DETAIL, entities: { ...DETAIL.entities,
      dose_switches: [SWITCH, "switch.sonia_8_00_pm_magnesium"] } };
    const { el, services } = await one({}, states, undefined, detail);
    const buttons = [...el.shadowRoot.querySelectorAll("[data-action='taken']")];
    expect(buttons.map((b: any) => b.classList.contains("primary"))).to.deep.equal([true, false]);
    expect(buttons[0].textContent.trim()).to.equal("Mark taken");
    expect(buttons[0].getAttribute("aria-label")).to.equal("Mark taken: Vitamin D (8:00 AM)");
    buttons[0].click();
    expect(services.at(-1)).to.deep.equal(["switch", "turn_on", { entity_id: SWITCH }]);
  });

  it("shows a dose timed from the previous one as due at its worked-out time", async () => {
    const states = sonaStates();
    const attrs = states[SWITCH].attributes;
    delete attrs.scheduled_at;
    Object.assign(attrs, { due_at: "2026-11-28T12:05:00-05:00", schedule_type: "relative" });
    const { el } = await one({}, states);
    const row = q(el, ".item").textContent.replace(/\s+/g, " ");
    expect(row).to.contain("12:05 PM");
    expect(row).to.contain("Due now");
    expect(act(el, "taken").classList.contains("primary")).to.equal(true);
  });

  it("names the medication in the confirmation toast", async () => {
    const toasts: string[] = [];
    const { el } = await one();
    el.addEventListener("hass-notification", (ev: any) => toasts.push(ev.detail.message));
    await click(el, "[data-action='taken']");
    expect(toasts.at(-1)).to.equal("Marked taken: Vitamin D (8:00 AM)");
  });

  it("says Given for a pet", async () => {
    const { el } = await one({}, sonaStates(), undefined, { ...DETAIL, patient_type: "cat" });
    expect(act(el, "taken").textContent.trim()).to.equal("Mark given");
  });

  it("asks before skipping, in the row, and keeps the dose when declined", async () => {
    const { el, services } = await one();
    await click(el, "[data-action='skip']");
    expect(text(el)).to.contain("Skip this dose today? No more reminders for it today.");
    expect(el.shadowRoot.activeElement).to.equal(act(el, "keep"));
    await click(el, "[data-action='keep']");
    expect(services.length).to.equal(0);
    await click(el, "[data-action='skip']");
    await click(el, "[data-action='confirm']");
    expect(services.at(-1)).to.deep.equal([API, "skip_today", { entity_id: SWITCH }]);
  });

  it("asks which were taken when skipping a dose of several medications", async () => {
    const states = sonaStates();
    states[SWITCH].attributes.medications = "Vitamin D, Magnesium";
    const { el, services } = await one({}, states);
    await click(el, "[data-action='skip']");
    const boxes = [...el.shadowRoot.querySelectorAll(".confirm input[type='checkbox']")];
    expect(boxes.map((b: any) => b.labels[0].textContent.trim())).to.deep.equal(["Magnesium", "Vitamin D"]);
    expect(text(el)).to.contain("Tick any you did take.");
    expect(act(el, "confirm").textContent.trim()).to.equal("Skip the whole dose");
    boxes[1].click();
    await el.updateComplete;
    expect(act(el, "confirm").textContent.trim()).to.equal("Mark 1 taken, skip the rest");
    await click(el, "[data-action='confirm']");
    expect(services.at(-1)).to.deep.equal(
      [API, "mark_given", { entity_id: SWITCH, skipped: ["Magnesium"] }]);
  });

  it("skips the whole dose when nothing is ticked, and offers a group's medications", async () => {
    const states = sonaStates();
    states[SWITCH].attributes.medications = "Morning pills";
    const detail = { ...DETAIL, groups: [{ name: "Morning pills", meds: ["NAC", "Choline"] }] };
    const { el, services } = await one({}, states, undefined, detail);
    await click(el, "[data-action='skip']");
    const boxes = [...el.shadowRoot.querySelectorAll(".confirm input[type='checkbox']")];
    expect(boxes.map((b: any) => b.labels[0].textContent.trim())).to.deep.equal(["Choline", "NAC"]);
    await click(el, "[data-action='confirm']");
    expect(services.at(-1)).to.deep.equal([API, "skip_today", { entity_id: SWITCH }]);
  });

  it("shows which medications were left out of a dose that was marked taken", async () => {
    const states = sonaStates();
    Object.assign(states[SWITCH], { state: "on" });
    Object.assign(states[SWITCH].attributes, { medications: "Vitamin D, Magnesium", skipped: ["Magnesium"] });
    const { el } = await one({}, states);
    expect(q(el, ".item").textContent.replace(/\s+/g, " ")).to.contain("Not taken: Magnesium");
  });

  it("lets a skipped dose be un-skipped and a taken dose be undone", async () => {
    const states = sonaStates();
    states[SWITCH].attributes.skipped_today = true;
    const { el, services } = await one({}, states);
    act(el, "unskip").click();
    expect(services.at(-1)).to.deep.equal([API, "unskip_today", { entity_id: SWITCH }]);
    states[SWITCH].attributes.skipped_today = false;
    states[SWITCH].state = "on";
    el.acting = "";
    el.requestUpdate();
    await el.updateComplete;
    expect(text(el)).to.contain("Taken");
    act(el, "undo").click();
    expect(services.at(-1)).to.deep.equal(["switch", "turn_off", { entity_id: SWITCH }]);
  });

  it("resumes a paused dose through its pause switch", async () => {
    const states = sonaStates();
    states[SWITCH].attributes.paused = true;
    states["switch.sonia_pause_vitamin_d"] = { state: "on", attributes: {} };
    const detail = { ...DETAIL, entities: { ...DETAIL.entities,
      pause_switches: { [SWITCH]: "switch.sonia_pause_vitamin_d" } } };
    const { el, services } = await one({}, states, undefined, detail);
    expect(act(el, "taken")).to.equal(null);
    act(el, "resume").click();
    expect(services.at(-1)).to.deep.equal(["switch", "turn_off", { entity_id: "switch.sonia_pause_vitamin_d" }]);
  });

  it("offers to set up the first dose when there are none", async () => {
    const detail = { ...DETAIL, doses: [], entities: { ...DETAIL.entities, dose_switches: [] } };
    const { el } = await one({}, sonaStates(), undefined, detail);
    expect(text(el)).to.contain("No doses set up yet.");
    await click(el, "[data-action='first-dose']");
    expect(el.tab).to.equal("schedule");
    expect(el.editing).to.deep.equal({ kind: "dose", key: null });
  });

  it("warns on Today when reminders are only being logged, and leads to Alerts", async () => {
    const { el } = await one();
    expect(text(el)).to.contain("Reminders are in test mode");
    expect(text(el)).not.to.contain("shadow");
    await click(el, "[data-action='open-alerts']");
    expect(el.tab).to.equal("alerts");
  });

  it("alerts when reminders are off, and is quiet when they are on", async () => {
    const states = sonaStates();
    states["sensor.sonia_alerts"].state = "off";
    const { el } = await one({}, states);
    expect(q(el, ".strip.danger[role='alert']").textContent).to.contain("Reminders are off");
    states["sensor.sonia_alerts"].state = "live";
    el.requestUpdate();
    await el.updateComplete;
    expect(q(el, ".strip")).to.equal(null);
    expect(text(el)).to.contain("Reminders are on · At Home");
  });

  it("shows the error when marking a dose fails", async () => {
    const { el, hass } = await one();
    hass.callService = async () => { throw { message: "Entity unavailable" }; };
    await click(el, "[data-action='taken']");
    expect(q(el, "[role='alert']").textContent).to.contain("Entity unavailable");
  });

  it("saves a trip spot and says which one", async () => {
    const toasts: string[] = [];
    const { el, sent } = await one({ [`${API}/place/add`]: { place: { name: "Trip spot 1" }, places: [] } });
    el.addEventListener("hass-notification", (ev: any) => toasts.push(ev.detail.message));
    await click(el, "[data-action='remind-here']");
    expect(sent.at(-1)).to.deep.include({ type: `${API}/place/add`, entry_id: "e-sonia" });
    expect(toasts.at(-1)).to.contain("Trip spot 1");
  });
});

describe("Pill Watch panel: as-needed medications", () => {
  const PRN = "switch.sonia_sumatriptan_as_needed";
  const LOG = "button.sonia_log_sumatriptan_dose";
  const setup = () => {
    const states = sonaStates();
    states[PRN] = { entity_id: PRN, state: "off",
      attributes: { medications: "Sumatriptan", schedule_type: "prn", time_format: "12h" } };
    states["sensor.sonia_sumatriptan_doses_today"] = { state: "1", attributes: {} };
    states["sensor.sonia_sumatriptan_last_taken"] = { state: "2026-11-28T15:10:00-05:00", attributes: {} };
    states["number.sonia_sumatriptan_supply"] = { state: "4", attributes: {} };
    const entities = { ...DETAIL.entities, dose_switches: [SWITCH, PRN],
      supplies: { ...DETAIL.entities.supplies, sumatriptan: "number.sonia_sumatriptan_supply" },
      as_needed: { [PRN]: { log: LOG, doses_today: "sensor.sonia_sumatriptan_doses_today",
        last_taken: "sensor.sonia_sumatriptan_last_taken" } } };
    return { states, detail: { ...DETAIL, entities } };
  };

  it("logs an as-needed dose with its button, after asking, and says how many are left", async () => {
    const { states, detail } = setup();
    const { el, services } = await one({}, states, undefined, detail);
    const card = q(el, "[data-card='as-needed']");
    const words = card.textContent.replace(/\s+/g, " ");
    expect(words).to.contain("Sumatriptan");
    expect(words).to.contain("1 today · last 3:10 PM");
    expect(card.querySelector("[data-action='taken']")).to.equal(null); // not a scheduled dose
    await click(el, "[data-action='log']");
    expect(text(el)).to.contain("Log a dose of Sumatriptan now? 4 on hand.");
    expect(services.length).to.equal(0);
    await click(el, "[data-action='confirm']");
    expect(services.at(-1)).to.deep.equal(["button", "press", { entity_id: LOG }]);
  });

  it("sets take-as-needed on the medication, with how many and the limits", async () => {
    let saved: any;
    const { el } = await one({ [`${API}/medication/save`]: (m: any) => { saved = m; return {}; } });
    await goto(el, "medications");
    el.editMedication("Vitamin D");
    await el.updateComplete;
    const names = () => q(el, ".editor ha-form").schema.map((f: any) => f.name);
    expect(names()).to.include("as_needed");
    expect(names()).not.to.include("as_needed_amount");
    el.form = { ...el.form, as_needed: true };
    await el.updateComplete;
    expect(names()).to.include.members(["as_needed_amount", "min_interval_hours", "max_per_day"]);
    el.form = { ...el.form, as_needed_amount: 2, max_per_day: 3 };
    await el.saveMedication();
    expect(saved.medication.as_needed).to.deep.equal({ on: true, amount: 2, min_interval_hours: 0, max_per_day: 3 });
    expect(saved.medication).not.to.have.property("as_needed_amount");
  });

  it("offers \"marks itself\" on a dose with its own time, says so on its rows, and stops asking the amount", async () => {
    const states = sonaStates();
    states["switch.sonia_9_00_pm_night_pill"] = {
      entity_id: "switch.sonia_9_00_pm_night_pill", state: "off",
      attributes: { medications: "Night pill", scheduled_today: true, auto_mark: true,
        scheduled_at: "2099-11-28T21:00:00-05:00", time_format: "12h" },
    };
    const detail = { ...DETAIL,
      doses: [...DETAIL.doses,
        { id: "night", time: "21:00", meds: "Night pill", schedule_type: "weekdays", days: ["mon"], auto_mark: true }],
      entities: { ...DETAIL.entities, dose_switches: [SWITCH, "switch.sonia_9_00_pm_night_pill"] } };
    const { el } = await one({}, states, undefined, detail);
    const today = [...el.shadowRoot.querySelectorAll("[data-auto]")].map((n: any) => n.textContent.trim());
    expect(today).to.deep.equal(["Marks itself at 9:00 PM, no reminder"]);
    await goto(el, "schedule");
    const rows = [...el.shadowRoot.querySelectorAll("[data-auto]")].map((n: any) => n.textContent.trim());
    expect(rows).to.deep.equal(["Marks itself, no reminder"]);
    const names = () => el.doseSchema().map((f: any) => f.name);
    el.editDose(null);
    expect(names()).to.include.members(["ask_units", "auto_mark"]);
    el.form = { ...el.form, auto_mark: true };
    expect(names()).to.include("auto_mark").and.not.include("ask_units");
    el.form = { ...el.form, schedule_type: "relative" };
    expect(names()).not.to.include("auto_mark");
    el.editing = null;
  });

  it("shows an as-needed medication as such, off the Schedule, and opens its settings", async () => {
    const detail = { ...DETAIL,
      doses: [...DETAIL.doses, { time: "00:00", meds: "Sumatriptan", schedule_type: "prn",
        amounts: { Sumatriptan: 2 }, max_per_day: 2, min_interval_hours: 4 }],
      medications: [...DETAIL.medications, { med_name: "Sumatriptan" }] };
    const { el } = await one({}, sonaStates(), undefined, detail);
    await goto(el, "schedule");
    expect(text(el)).not.to.contain("Sumatriptan");
    el.editDose(null);
    const repeats = el.doseSchema().find((f: any) => f.name === "schedule_type");
    expect(repeats.selector.select.options.map((o: any) => o.value)).not.to.include("prn");
    el.editing = null;
    await goto(el, "medications");
    const row = [...el.shadowRoot.querySelectorAll("[data-card='medications'] .item")]
      .find((r: any) => r.textContent.includes("Sumatriptan"));
    expect(row.textContent).to.contain("As needed");
    el.editMedication("Sumatriptan");
    expect(el.form).to.deep.include({ as_needed: true, as_needed_amount: 2, max_per_day: 2, min_interval_hours: 4 });
  });

  it("keeps as-needed medications out of today's due and upcoming counts", async () => {
    const { states, detail } = setup();
    const patient = { ...PATIENT, entities: detail.entities };
    const { el } = await mount({ [`${API}/patients`]: [patient, CAT] }, states);
    const row = q(el, ".patient-row").textContent;
    expect(row).to.contain("1 due");
    expect(row).not.to.contain("upcoming");
  });
});

describe("Pill Watch panel: tabs", () => {
  it("offers Pet care for pets, Caretakers for a person with no login, and Setup to administrators", async () => {
    const tabs = (el: any) => [...el.shadowRoot.querySelectorAll("[role='tab']")].map((t: any) => t.textContent.trim());
    const person = await one();
    expect(tabs(person.el)).to.deep.equal(["Today", "Schedule", "Supplies", "Medications", "Alerts"]);
    const pet = await one({}, sonaStates(), ADMIN, { ...DETAIL, patient_type: "cat", person: null });
    expect(tabs(pet.el)).to.deep.equal(["Today", "Schedule", "Supplies", "Medications", "Alerts", "Pet care", "Setup"]);
    const unlinked = await one({}, sonaStates(), undefined, { ...DETAIL, person: null });
    expect(tabs(unlinked.el)).to.deep.equal(["Today", "Schedule", "Supplies", "Medications", "Alerts", "Caretakers"]);
  });

  it("lets several caretakers be chosen, and says what a caretaker gets", async () => {
    let saved: any;
    const { el } = await one({ [`${API}/settings/update`]: (m: any) => { saved = m; return {}; } },
      sonaStates(), ADMIN, { ...DETAIL, person: null });
    await goto(el, "pet");
    const field = q(el, "ha-form").schema.find((f: any) => f.name === "caretakers");
    expect(field.selector).to.deep.equal({ entity: { domain: "person", multiple: true } });
    expect(text(el)).to.contain("Each caretaker gets Sonia's reminders on their own phone");
    el.petForm = { ...el.petForm, caretakers: ["person.mike", "person.sonia"] };
    await el.savePetCare();
    expect(saved.settings.caretakers).to.deep.equal(["person.mike", "person.sonia"]);
  });

  it("shows a caretaker who is not an administrator the list, with nothing to change in it", async () => {
    const states: any = sonaStates();
    states["person.mike"] = { state: "home", attributes: { friendly_name: "Mike Nestor" } };
    states["select.whiskers_whereabouts"] = { state: "home", attributes: { options: ["home", "travelling", "boarded"] } };
    const detail = { ...DETAIL, patient_type: "cat", person: null,
      settings: { ...DETAIL.settings, caretakers: ["person.mike", "person.gone"] },
      entities: { ...DETAIL.entities, whereabouts: "select.whiskers_whereabouts" } };
    const { el, sent } = await one({}, states, undefined, detail);
    await goto(el, "pet");
    // (Compared as booleans: a failing comparison of an element makes chai print all of it.)
    expect(Boolean(q(el, "ha-form")), "a form").to.equal(false);
    expect(Boolean(act(el, "save")), "a save button").to.equal(false);
    expect(text(el)).to.contain("Mike Nestor");
    expect(text(el)).to.contain("person.gone"); // someone since removed is still named
    expect(text(el)).to.contain("An administrator chooses the caretakers.");
    expect(q(el, "select[aria-label='Whereabouts']")).to.exist; // still theirs to set
    await click(el, "[data-tab='today']"); // and nothing to lose by leaving
    expect(el.tab).to.equal("today");
    expect(sent.some((m: any) => m.type === `${API}/settings/update`)).to.equal(false);
  });

  it("marks the selected tab for assistive technology", async () => {
    const { el } = await one();
    expect(q(el, "[role='tablist']")).to.exist;
    expect(q(el, "[data-tab='today']").getAttribute("aria-selected")).to.equal("true");
    await click(el, "[data-tab='schedule']");
    expect(q(el, "[data-tab='schedule']").getAttribute("aria-selected")).to.equal("true");
    expect(q(el, "[role='tabpanel']").getAttribute("aria-labelledby")).to.equal("tab-schedule");
  });
});

describe("Pill Watch panel: schedule, supplies, medications", () => {
  it("adds a dose from the Schedule tab", async () => {
    let saved: any;
    const { el, sent } = await one({ [`${API}/dose/save`]: (msg: any) => { saved = msg; return { doses: [] }; } });
    await goto(el, "schedule");
    await click(el, "[data-action='add']");
    el.form = { time: "20:00:00", meds: "Magnesium", schedule_type: "weekdays", days: ["mon", "tue"] };
    await el.saveDose();
    expect(saved).to.deep.include({ type: `${API}/dose/save`, entry_id: "e-sonia" });
    expect(saved.dose).to.deep.equal({ time: "20:00", meds: "Magnesium", schedule_type: "weekdays", days: ["mon", "tue"] });
    expect(saved.index).to.equal(undefined);
    expect(sent.at(-1).type).to.equal(`${API}/patient`); // reloaded after saving
  });

  it("brings the form into view when Add or Edit opens it", async () => {
    const seen: string[] = [];
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (this: Element) { seen.push(this.className); };
    try {
      const { el } = await one();
      await goto(el, "medications");
      seen.length = 0;
      await click(el, "[data-action='add']");
      expect(seen).to.include("editor");
      expect(el.shadowRoot.activeElement).to.equal(q(el, ".editor h3"));
      await click(el, "[data-action='cancel']");
      seen.length = 0;
      await click(el, "[data-action='edit']");
      expect(seen).to.include("editor");
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });

  it("edits a dose in place, by index", async () => {
    let saved: any;
    const { el } = await one({ [`${API}/dose/save`]: (m: any) => { saved = m; return {}; } });
    await goto(el, "schedule");
    await click(el, "[data-action='edit']");
    expect(el.form.meds).to.deep.equal(["Vitamin D"]);
    el.form = { ...el.form, time: "09:00" };
    await click(el, "[data-action='save']");
    expect(saved.index).to.equal(0);
    expect(saved.dose.time).to.equal("09:00");
  });

  it("shows the server's error beside Save when a save is rejected", async () => {
    const { el } = await one({ [`${API}/dose/save`]: () => new Error("time: invalid_time") });
    await goto(el, "schedule");
    el.editDose(0);
    el.form = { ...el.form, time: "25:00" };
    await el.saveDose();
    await el.updateComplete;
    expect(q(el, ".editor [role='alert']").textContent).to.contain("time: invalid_time");
  });

  it("always lists things A to Z, and the schedule by time", async () => {
    const detail = { ...DETAIL,
      doses: [
        { time: "20:00", meds: "Zinc", schedule_type: "weekdays", days: ["mon"] },
        { time: "08:00", meds: "Vitamin D", schedule_type: "weekdays", days: ["mon"] },
      ],
      medications: [{ med_name: "Zinc" }, { med_name: "aspirin" }, { med_name: "Vitamin D" }],
      groups: [{ name: "Night", meds: ["Zinc"] }, { name: "Day", meds: ["aspirin"] }],
      supplies: [
        { supply_med: "Zinc", supply_units: 5, supply_per_dose: 1, supply_threshold: 1, supply_refill_to: 5 },
        { supply_med: "aspirin", supply_units: 5, supply_per_dose: 1, supply_threshold: 1, supply_refill_to: 5 },
      ] };
    const { el } = await one({}, sonaStates(), undefined, detail);
    const titles = (card: string) => [...el.shadowRoot.querySelectorAll(`${card} .item .name`)]
      .map((n: any) => n.textContent.replace(n.querySelector(".meta")?.textContent || "", "").trim().split(/\s{2,}/)[0]);
    await goto(el, "medications");
    expect(titles("[data-card='medications']")).to.deep.equal(["aspirin", "Vitamin D", "Zinc"]);
    expect(titles("[data-card='groups']")).to.deep.equal(["Day", "Night"]);
    await goto(el, "supplies");
    expect(titles(".card")).to.deep.equal(["aspirin", "Zinc"]);
    await goto(el, "schedule");
    const times = [...el.shadowRoot.querySelectorAll(".card .item .time")].map((n: any) => n.textContent.trim());
    expect(times).to.deep.equal(["8:00 AM", "8:00 PM"]);
    // Editing the first row shown still edits that dose, not the first one stored.
    await click(el, "[data-action='edit']");
    expect(el.editing).to.deep.equal({ kind: "dose", key: 1 });
  });

  it("says on the Schedule when each dose is next due", async () => {
    const states = sonaStates();
    const add = (id: string, attributes: any, state = "off") => {
      states[id] = { entity_id: id, state, attributes: { medications: "x", time_format: "12h", ...attributes } };
    };
    add("switch.a", { next_due_in_days: 2, next_due_date: "2026-11-30" }); // a weekday dose, seen on Saturday
    add("switch.b", { next_due_in_days: 1, next_due_date: "2026-11-29" }, "on"); // taken today
    add("switch.c", { next_due_in_days: 0, next_due_date: "2026-11-28", scheduled_at: "2099-11-28T20:00:00-05:00" });
    add("switch.d", { next_due_in_days: 0, next_due_date: "2026-11-28", scheduled_at: "2020-11-28T07:00:00-05:00" });
    add("switch.e", { next_due_in_days: 9, next_due_date: "2026-12-07" });
    add("switch.f", { next_due_in_days: null, next_due_date: null, paused: true });
    add("switch.g", { next_due_in_days: null, next_due_date: null });
    add("switch.h", { next_due_in_days: 0, next_due_date: "2026-11-28", missed: true,
      scheduled_at: "2020-11-28T06:00:00-05:00" });
    const dose = (id: string, time: string) => ({ id, time, meds: id.toUpperCase(), schedule_type: "weekdays", days: ["mon"] });
    const detail = { ...DETAIL,
      doses: [dose("a", "08:00"), dose("b", "09:00"), dose("c", "20:00"), dose("d", "07:00"), dose("e", "10:00"),
        dose("f", "11:00"), dose("g", "12:00"), dose("h", "06:00")],
      entities: { ...DETAIL.entities,
        by_dose: Object.fromEntries("abcdefgh".split("").map((k) => [k, `switch.${k}`])) } };
    const { el } = await one({}, states, undefined, detail);
    await goto(el, "schedule");
    const lines = [...el.shadowRoot.querySelectorAll("[data-next]")].map((n: any) => n.textContent.replace(/\s+/g, " ").trim());
    expect(lines).to.deep.equal([
      "Missed today",                // h, 6:00 AM, past its window
      "Due now",                     // d, 7:00 AM, past its time and not taken
      "Next: Monday, 8:00 AM",       // a
      "Next: tomorrow, 9:00 AM",     // b
      "Next: Mon, Dec 7, 10:00 AM",  // e, more than a week away
      "Paused",                      // f
      "Not due again",               // g, its course has ended
      "Next: today, 8:00 PM",        // c
    ]);
  });

  it("keeps Delete out of the row: only inside the editor, and it asks first", async () => {
    let removed: any;
    const { el } = await one({ [`${API}/dose/remove`]: (m: any) => { removed = m; return {}; } });
    await goto(el, "schedule");
    expect(text(el)).not.to.contain("Delete");
    await click(el, "[data-action='edit']");
    await click(el, "[data-action='remove']");
    expect(text(el)).to.contain("Delete the 8:00 AM dose (Vitamin D)? Its reminders stop.");
    expect(removed).to.equal(undefined);
    await click(el, "[data-action='confirm']");
    expect(removed).to.deep.include({ entry_id: "e-sonia", index: 0 });
  });

  it("shows the error when a delete is rejected", async () => {
    const { el } = await one({ [`${API}/dose/remove`]: () => new Error("No such dose") });
    await goto(el, "schedule");
    await el.deleteDose(0);
    await el.updateComplete;
    expect(q(el, "[role='alert']").textContent).to.contain("No such dose");
  });

  it("offers known medications in the dose editor, with the amount settings", async () => {
    const { el } = await one({}, sonaStates(), undefined,
      { ...DETAIL, medications: [...DETAIL.medications, { med_name: "Ibuprofen" }] });
    await goto(el, "schedule");
    el.editDose(null);
    const schema = el.doseSchema();
    const meds = schema.find((f: any) => f.name === "meds");
    expect(meds.selector.select.options).to.deep.equal(["Ibuprofen", "Vitamin D"]); // A to Z
    expect(schema.map((f: any) => f.name)).to.include("ask_units");
  });

  it("offers every medication on the list for supply tracking, on a dose or not", async () => {
    const detail = { ...DETAIL, supplies: [],
      medications: [...DETAIL.medications, { med_name: "Ibuprofen" }] };
    const { el } = await one({}, sonaStates(), undefined, detail);
    await goto(el, "supplies");
    await click(el, "[data-action='add']");
    const med = q(el, ".editor ha-form").schema.find((f: any) => f.name === "supply_med");
    expect(med.selector.select.options).to.deep.equal(["Ibuprofen", "Vitamin D"]); // A to Z
  });

  it("says when a tracked medication is on no dose, so nothing counts it down", async () => {
    const detail = { ...DETAIL, doses: [] };
    const { el } = await one({}, sonaStates(), undefined, detail);
    await goto(el, "supplies");
    expect(text(el)).to.contain("Not on a dose yet, so nothing counts it down");
  });

  it("shows when a supply was last refilled and about when it runs out", async () => {
    const states = sonaStates();
    states["number.sonia_vitamin_d_supply"].attributes = {
      last_refill: "2026-11-20", est_runout_date: "2027-01-09" };
    const { el } = await one({}, states);
    await goto(el, "supplies");
    expect(text(el)).to.contain("Refilled 2026-11-20 · runs out about 2027-01-09");
  });

  it("asks how many came in the refill, shows the new count, and sends that amount", async () => {
    let sent: any;
    const { el, services } = await one({ [`${API}/supply/refill`]: (m: any) => { sent = m; return {}; } });
    await goto(el, "supplies");
    expect(text(el)).to.contain("42 on hand · warn at 10");
    await click(el, "[data-action='refill']");
    const input = q(el, "input[type='number']");
    expect(input.labels[0].textContent).to.contain("How many did you get?");
    expect(input.value).to.equal("60"); // the usual full supply
    expect(text(el)).to.contain("The count goes from 42 to 60.");
    input.value = "45";
    input.dispatchEvent(new Event("input"));
    await el.updateComplete;
    expect(text(el)).to.contain("The count goes from 42 to 45.");
    await click(el, "[data-action='keep']");
    expect(sent).to.equal(undefined);
    await click(el, "[data-action='refill']");
    q(el, "input[type='number']").value = "45";
    q(el, "input[type='number']").dispatchEvent(new Event("input"));
    await click(el, "[data-action='confirm']");
    expect(sent).to.deep.include({ entry_id: "e-sonia", med: "Vitamin D", amount: 45 });
    expect(services.length).to.equal(0);
  });

  it("adds the amount to what is left when the supply is set to add", async () => {
    const detail = { ...DETAIL, supplies: [{ ...DETAIL.supplies[0], supply_refill_add: true }] };
    const { el } = await one({}, sonaStates(), undefined, detail);
    await goto(el, "supplies");
    await click(el, "[data-action='refill']");
    expect(text(el)).to.contain("The count goes from 42 to 102.");
  });

  it("renames a medication when its name is changed", async () => {
    let saved: any;
    const { el } = await one({ [`${API}/medication/save`]: (m: any) => { saved = m; return {}; } });
    await goto(el, "medications");
    el.editMedication("Vitamin D");
    await el.updateComplete;
    const form = q(el, ".editor ha-form");
    expect(form.schema[0].name).to.equal("med_name");
    el.form = { ...el.form, med_name: " Vitamin D3 " };
    await el.updateComplete;
    expect(text(el)).to.contain("Its supply, groups and doses follow the new name.");
    await el.saveMedication();
    expect(saved.rename_from).to.equal("Vitamin D");
    expect(saved.medication.med_name).to.equal("Vitamin D3");
    el.editMedication("Vitamin D");
    await el.saveMedication();
    expect(saved).not.to.have.property("rename_from");
  });

  it("edits a supply from the live count and corrects the counter when it is changed", async () => {
    let supply: any;
    const detail = { ...DETAIL, supplies: [{ ...DETAIL.supplies[0], supply_cost: 0.25, supply_refills: 3 }] };
    const { el, services } = await one(
      { [`${API}/supply/save`]: (m: any) => { supply = m.supply; return {}; } }, sonaStates(), undefined, detail);
    await goto(el, "supplies");
    el.editSupply("Vitamin D");
    expect(el.form.supply_units).to.equal(42); // what is on hand now, not the saved starting count
    el.form = { ...el.form, supply_units: 40 };
    await el.saveSupply();
    expect(services.at(-1)).to.deep.equal(
      ["number", "set_value", { entity_id: "number.sonia_vitamin_d_supply", value: 40 }]);
    expect(supply).to.deep.include({ supply_units: 40, supply_cost: 0.25, supply_refills: 3 });
  });

  it("adds a medication that is not on the schedule yet", async () => {
    let saved: any;
    const { el } = await one({ [`${API}/medication/save`]: (m: any) => { saved = m; return {}; } });
    await goto(el, "medications");
    await click(el, "[data-action='add']");
    el.form = { med_name: " Aspirin ", strength: "81 mg" };
    await el.saveMedication();
    expect(saved.medication).to.deep.include({ med_name: "Aspirin", strength: "81 mg" });
  });

  it("records the prescribing doctor with a medication and shows it in the list", async () => {
    let saved: any;
    const detail = { ...DETAIL, medications: [{ med_name: "Vitamin D", strength: "2000 IU", prescriber: "Dr Patel" }] };
    const { el } = await one({ [`${API}/medication/save`]: (m: any) => { saved = m; return {}; } },
      sonaStates(), undefined, detail);
    await goto(el, "medications");
    expect(text(el)).to.contain("2000 IU · prescribed by Dr Patel");
    await click(el, "[data-action='edit']");
    const form = q(el, ".editor ha-form");
    expect(form.schema.map((f: any) => f.name)).to.include("prescriber");
    expect(form.computeLabel({ name: "prescriber" })).to.equal("Prescribing doctor");
    el.form = { ...el.form, prescriber: "Dr Okafor" };
    await el.saveMedication();
    expect(saved.medication).to.deep.include({ med_name: "Vitamin D", prescriber: "Dr Okafor" });
  });

  it("stops a medication that is on the schedule, saying what that changes", async () => {
    let removed: any;
    const { el } = await one({ [`${API}/medication/remove`]: (m: any) => { removed = m; return {}; } });
    await goto(el, "medications");
    el.editMedication("Vitamin D");
    await el.updateComplete;
    await click(el, "[data-action='stop']");
    expect(text(el)).to.contain(
      "Stop Vitamin D? It is taken out of 1 dose and its supply is no longer tracked. Its details are kept, marked stopped.");
    expect(removed).to.equal(undefined);
    await click(el, "[data-action='confirm']");
    expect(removed).to.deep.include({ entry_id: "e-sonia", name: "Vitamin D", keep_details: true });
  });

  it("deletes a medication outright, after asking", async () => {
    let removed: any;
    const { el } = await one({ [`${API}/medication/remove`]: (m: any) => { removed = m; return {}; } });
    await goto(el, "medications");
    el.editMedication("Vitamin D");
    await el.updateComplete;
    await click(el, "[data-action='remove']");
    expect(text(el)).to.contain("Delete Vitamin D? It is taken out of 1 dose, its supply is no longer tracked and its details are deleted.");
    await click(el, "[data-action='confirm']");
    expect(removed).to.deep.include({ name: "Vitamin D", keep_details: false });
  });

  it("shows a stopped medication as stopped, with only Delete left", async () => {
    const { el } = await one({}, sonaStates(), undefined,
      { ...DETAIL, medications: [...DETAIL.medications, { med_name: "Ibuprofen", stopped: "2026-11-20" }] });
    await goto(el, "medications");
    expect(text(el)).to.contain("Stopped 2026-11-20");
    el.editMedication("Ibuprofen");
    await el.updateComplete;
    expect(act(el, "stop")).to.equal(null);
    expect(act(el, "remove")).to.exist;
  });
});

describe("Pill Watch panel: groups and amounts", () => {
  const GROUPED = {
    ...DETAIL,
    doses: [{ time: "08:00", meds: "Morning pills", schedule_type: "weekdays", days: ["mon"] }],
    supplies: [],
    medications: [{ med_name: "NAC", prescriber: "Dr Patel" }, { med_name: "Milk Thistle" }],
    groups: [{ name: "Morning pills", meds: ["NAC", "Milk Thistle"], amounts: { "Milk Thistle": 2 } }],
  };
  const groupedStates = () => {
    const states = sonaStates();
    Object.assign(states[SWITCH].attributes, { medications: "Morning pills", amounts: { "Milk Thistle": 2 } });
    return states;
  };

  it("shows what is in a grouped dose, with how many of each", async () => {
    const { el } = await one({}, groupedStates(), undefined, GROUPED);
    const row = q(el, ".item").textContent.replace(/\s+/g, " ");
    expect(row).to.contain("Morning pills");
    expect(row).to.contain("NAC, Milk Thistle ×2");
  });

  it("offers a group's medications for supply tracking, not the group", async () => {
    const { el } = await one({}, groupedStates(), undefined, GROUPED);
    await goto(el, "supplies");
    await click(el, "[data-action='add']");
    const med = q(el, ".editor ha-form").schema.find((f: any) => f.name === "supply_med");
    expect(med.selector.select.options).to.deep.equal(["Milk Thistle", "NAC"]); // A to Z
  });

  it("lists groups apart from medications, and the group is not a medication", async () => {
    const { el } = await one({}, groupedStates(), undefined, GROUPED);
    await goto(el, "medications");
    const groups = q(el, "[data-card='groups']").textContent.replace(/\s+/g, " ");
    expect(groups).to.contain("Morning pills");
    expect(groups).to.contain("NAC, Milk Thistle ×2");
    expect(groups).to.contain("Used by 1 dose");
    const meds = [...el.shadowRoot.querySelectorAll("[data-card='medications'] .item .name")]
      .map((n: any) => n.textContent.replace(n.querySelector(".meta").textContent, "").trim());
    expect(meds).to.deep.equal(["Milk Thistle", "NAC"]); // A to Z
  });

  it("saves a group with an amount for each medication", async () => {
    let saved: any;
    const { el } = await one({ [`${API}/group/save`]: (m: any) => { saved = m; return {}; } },
      groupedStates(), undefined, GROUPED);
    await goto(el, "medications");
    el.editGroup("Morning pills");
    await el.updateComplete;
    const form = q(el, ".editor ha-form");
    expect(form.schema.map((f: any) => f.name)).to.deep.equal(["meds", "amount__NAC", "amount__Milk Thistle"]);
    expect(form.computeLabel({ name: "amount__NAC" })).to.equal("NAC: how many each time");
    expect(el.form["amount__NAC"]).to.equal(1);
    expect(el.form["amount__Milk Thistle"]).to.equal(2);
    el.form = { ...el.form, "amount__NAC": 3 };
    await el.saveGroup();
    expect(saved.group).to.deep.equal(
      { name: "Morning pills", meds: ["NAC", "Milk Thistle"], amounts: { NAC: 3, "Milk Thistle": 2 } });
  });

  it("lists medications A to Z when choosing what goes in a group", async () => {
    const detail = { ...GROUPED, medications: [
      { med_name: "NAC" }, { med_name: "milk thistle" }, { med_name: "Choline" }, { med_name: "Asprin" }] };
    const { el } = await one({}, groupedStates(), undefined,
      { ...detail, groups: [{ name: "Morning pills", meds: ["NAC", "milk thistle"] }] });
    await goto(el, "medications");
    await click(el, "[data-action='add-group']");
    const field = q(el, ".editor ha-form").schema.find((f: any) => f.name === "meds");
    expect(field.selector.select.options).to.deep.equal(["Asprin", "Choline", "milk thistle", "NAC"]);
  });

  it("will not offer to delete a group that doses still use", async () => {
    const { el } = await one({}, groupedStates(), undefined, GROUPED);
    await goto(el, "medications");
    el.editGroup("Morning pills");
    await el.updateComplete;
    expect(act(el, "remove")).to.equal(null);
    expect(text(el)).to.contain("Used by 1 dose. Take it out of that dose on Schedule to delete it.");
  });

  it("sets how many of each medication a dose uses, but not for a group's own", async () => {
    let saved: any;
    const detail = { ...GROUPED, doses: [{ time: "08:00", meds: "Morning pills, Vitamin C",
      schedule_type: "weekdays", days: ["mon"], amounts: { "Vitamin C": 3 } }] };
    const { el } = await one({ [`${API}/dose/save`]: (m: any) => { saved = m; return {}; } },
      groupedStates(), undefined, detail);
    await goto(el, "schedule");
    el.editDose(0);
    const names = el.doseSchema().map((f: any) => f.name);
    expect(names).to.include("amount__Vitamin C");
    expect(names).not.to.include("amount__Morning pills");
    expect(names).not.to.include("dose_units");
    expect(el.form["amount__Vitamin C"]).to.equal(3);
    const meds = el.doseSchema().find((f: any) => f.name === "meds");
    expect(meds.selector.select.options[0]).to.deep.equal(
      { value: "Morning pills", label: "Morning pills (group: NAC, Milk Thistle)" });
    el.form = { ...el.form, "amount__Vitamin C": 2 };
    await el.saveDose();
    expect(saved.dose.meds).to.equal("Morning pills, Vitamin C");
    expect(saved.dose.amounts).to.deep.equal({ "Vitamin C": 2 });
  });

  it("suggests the doctors already entered for the prescribing doctor", async () => {
    const { el } = await one({}, groupedStates(), undefined, GROUPED);
    await goto(el, "medications");
    el.editMedication("Milk Thistle");
    await el.updateComplete;
    const field = q(el, ".editor ha-form").schema.find((f: any) => f.name === "prescriber");
    expect(field.selector).to.deep.equal(
      { select: { mode: "dropdown", custom_value: true, options: ["Dr Patel"] } });
  });
});

describe("Pill Watch panel: unsaved changes", () => {
  it("asks before a tab switch discards an edited dose", async () => {
    const { el } = await one();
    await goto(el, "schedule");
    el.editDose(0);
    el.form = { ...el.form, time: "09:00" };
    await el.updateComplete;
    await click(el, "[data-tab='today']");
    expect(el.tab).to.equal("schedule");
    expect(text(el)).to.contain("You changed this dose and haven't saved it.");
    await click(el, "[data-action='guard-keep']");
    expect(el.editing).to.not.equal(null);
    await click(el, "[data-tab='today']");
    await click(el, "[data-action='guard-discard']");
    expect(el.tab).to.equal("today");
    expect(el.editing).to.equal(null);
  });

  it("saves and then continues when asked to", async () => {
    let saved: any;
    const { el } = await one({ [`${API}/dose/save`]: (m: any) => { saved = m; return {}; } });
    await goto(el, "schedule");
    el.editDose(0);
    el.form = { ...el.form, time: "09:00" };
    await el.updateComplete;
    await click(el, "[data-tab='supplies']");
    await click(el, "[data-action='guard-save']");
    await tick();
    expect(saved.dose.time).to.equal("09:00");
    expect(el.tab).to.equal("supplies");
  });

  it("leaves without asking when nothing was changed", async () => {
    const { el } = await one();
    await goto(el, "schedule");
    el.editDose(0);
    await el.updateComplete;
    await click(el, "[data-tab='today']");
    expect(el.tab).to.equal("today");
  });

  it("guards changed caretakers, and does not mistake an emptied field for a change", async () => {
    const { el } = await one({}, sonaStates(), ADMIN, { ...DETAIL, person: null });
    await goto(el, "pet");
    el.petForm = { caretakers: [], travels_with: undefined }; // what the form holds after clearing a blank field
    await el.updateComplete;
    await click(el, "[data-tab='today']");
    expect(el.tab).to.equal("today");
    await goto(el, "pet");
    el.petForm = { ...el.petForm, caretakers: ["person.mike"] };
    await el.updateComplete;
    await click(el, "[data-tab='today']");
    expect(el.tab).to.equal("pet");
    expect(text(el)).to.contain("You changed the caretakers and haven't saved it.");
  });

  it("guards changed alert settings too", async () => {
    const { el } = await one();
    await goto(el, "alerts");
    el.alertsForm = { ...el.alertsForm, delivery: "live" };
    await el.updateComplete;
    await click(el, "[data-tab='today']");
    expect(el.tab).to.equal("alerts");
    expect(text(el)).to.contain("You changed the alert settings and haven't saved it.");
  });
});

describe("Pill Watch panel: alerts and setup", () => {
  it("groups alert settings and saves them in one request", async () => {
    let saved: any;
    const { el } = await one({ [`${API}/alerts/save`]: (m: any) => { saved = m; return {}; } });
    await goto(el, "alerts");
    const headings = [...el.shadowRoot.querySelectorAll("section h3")].map((h: any) => h.textContent);
    expect(headings).to.deep.equal(["Delivery", "Send reminders to", "Where", "Timing"]);
    el.alertsForm = { ...el.alertsForm, delivery: "live", nag_interval: 15 };
    await el.updateComplete;
    await click(el, "[data-action='save']");
    expect(saved.settings).to.deep.include({ delivery: "live", critical: true, travel_miles: 75 });
    expect(saved.reminder).to.deep.equal({ nag_minutes: 240, nag_interval: 15 });
  });

  it("offers to keep medication names out of reminders, and saves the choice", async () => {
    let saved: any;
    const { el } = await one({ [`${API}/alerts/save`]: (m: any) => { saved = m; return {}; } });
    await goto(el, "alerts");
    const form = q(el, "section ha-form");
    expect(form.schema.map((f: any) => f.name)).to.deep.equal(["delivery", "critical", "hide_names"]);
    expect(form.computeLabel({ name: "hide_names" })).to.equal("Hide medication names in reminders");
    expect(form.computeHelper({ name: "hide_names" })).to.contain("8:00 AM dose");
    await el.saveAlerts();
    expect(saved.settings.hide_names).to.equal(false);
    el.alertsForm = { ...el.alertsForm, hide_names: true };
    await el.saveAlerts();
    expect(saved.settings.hide_names).to.equal(true);
  });

  it("warns before a save that stops reminders reaching the phone", async () => {
    const detail = { ...DETAIL, settings: { ...DETAIL.settings, delivery: "live" } };
    const { el } = await one({}, sonaStates(), undefined, detail);
    await goto(el, "alerts");
    expect(text(el)).not.to.contain("stops reminders");
    el.alertsForm = { ...el.alertsForm, delivery: "off" };
    await el.updateComplete;
    expect(text(el)).to.contain("Saving this stops reminders reaching Sonia's phone.");
  });

  it("offers only Apple Watches as the watch, never the phone or the hub", async () => {
    const { el, hass } = await one();
    hass.config.components = ["wrist_assistant"];
    const watch = el.watchSchema().find((f: any) => f.name === "watch_device");
    expect(watch.selector).to.deep.equal(
      { device: { filter: [{ integration: "wrist_assistant", model: "Apple Watch" }] } });
    hass.config.components = [];
    expect(el.watchSchema()).to.deep.equal([]);
  });

  it("says where phone reminders go, and that the watch picker is only an optional watch", async () => {
    const { el, hass } = await one();
    hass.config.components = ["wrist_assistant"];
    await goto(el, "alerts");
    const section = [...el.shadowRoot.querySelectorAll("section")]
      .find((x: any) => x.querySelector("h3").textContent === "Send reminders to");
    const words = section.textContent.replace(/\s+/g, " ");
    expect(words).to.contain("Phone: mobile_app_sonia_iphone");
    expect(words).to.contain("The phone is not chosen here");
    expect(section.querySelector("ha-form").computeLabel({ name: "watch_device" })).to.equal("Apple Watch (optional)");
    // The watch picker sits in this section, not among the delivery settings.
    expect(section.querySelector("ha-form")).to.exist;
  });

  it("chooses phone, watch or both on the Alerts tab, in plain words", async () => {
    const states = sonaStates();
    states["select.sonia_alert_to"] = { state: "phone", attributes: { options: ["phone", "watch", "both"] } };
    const { el, services } = await one({}, states);
    expect(q(el, "select")).to.equal(null); // not on Today
    await goto(el, "alerts");
    const select = q(el, "select[aria-label='Send reminders to']");
    expect([...select.options].map((o: any) => o.textContent.trim())).to.deep.equal(
      ["Phone", "Watch", "Phone and watch"]);
    select.value = "both";
    select.dispatchEvent(new Event("change"));
    expect(services.at(-1)).to.deep.equal(
      ["select", "select_option", { entity_id: "select.sonia_alert_to", option: "both" }]);
  });

  it("says how to get the watch choices when only the phone is available", async () => {
    const { el } = await one();
    await goto(el, "alerts");
    expect(q(el, "select[aria-label='Send reminders to']")).to.equal(null);
    expect(text(el)).to.contain("Phone only");
  });

  it("lists saved trip spots and removes one after asking", async () => {
    const states = sonaStates();
    states["sensor.sonia_alerts"].attributes.places = [{ name: "Trip spot 1", added: "2026-11-27T19:00:00-07:00" }];
    const { el, sent } = await one({ [`${API}/place/remove`]: { places: [] } }, states);
    await goto(el, "alerts");
    expect(text(el)).to.contain("Trip spot 1");
    await click(el, "[data-action='remove-place']");
    expect(text(el)).to.contain("Stop reminders at Trip spot 1?");
    await click(el, "[data-action='confirm']");
    expect(sent.at(-1)).to.deep.include({ type: `${API}/place/remove`, entry_id: "e-sonia", index: 0 });
  });

  it("keeps voice assistants out unless an administrator lets them in, and says what that allows", async () => {
    let saved: any;
    const { el } = await one({ [`${API}/setup/save`]: (m: any) => { saved = m; return {}; } }, sonaStates(), ADMIN);
    await goto(el, "setup");
    const headings = [...el.shadowRoot.querySelectorAll("section h3")].map((h: any) => h.textContent);
    expect(headings).to.include("Voice assistants");
    const section = [...el.shadowRoot.querySelectorAll("section")]
      .find((x: any) => x.querySelector("h3").textContent === "Voice assistants");
    const form = section.querySelector("ha-form");
    expect(form.schema.map((f: any) => f.name)).to.deep.equal(["voice_assistants", "voice_as_needed"]);
    expect(form.data.voice_assistants).to.equal("off");
    expect(form.computeLabel({ name: "voice_assistants" })).to.equal("Voice assistants can mark");
    expect(form.schema[0].selector.select.options.map((o: any) => o.label)).to.deep.equal(
      ["Nothing", "Only doses that use a group", "All scheduled doses"]);
    expect(form.computeHelper({ name: "voice_assistants" })).to.contain("never a medication's name");
    expect(form.computeLabel({ name: "voice_as_needed" })).to.equal("Also let them log as-needed medications");
    expect(form.computeHelper({ name: "voice_as_needed" })).to.contain("by the medication's name");
    const words = section.textContent.replace(/\s+/g, " ");
    expect(words).to.contain("Assist, Alexa and Google see nothing of Sonia's unless you choose it here");
    expect(words).to.contain("HomeKit");
    el.setupForm = { ...el.setupForm, voice_assistants: "groups", voice_as_needed: true };
    await el.updateComplete;
    await click(el, "[data-action='save']");
    expect(saved.setup).to.deep.include({ voice_assistants: "groups", voice_as_needed: true });
  });

  it("can stop using a notify service for someone reminded through caretakers", async () => {
    let saved: any;
    const detail = { ...DETAIL, patient_type: "dog", person: null,
      settings: { ...DETAIL.settings, caretakers: ["person.mike"] },
      setup: { ...DETAIL.setup, patient_type: "dog", notify: "notify" } };
    const { el } = await one({ [`${API}/setup/save`]: (m: any) => { saved = m; return {}; } },
      sonaStates(), ADMIN, detail);
    await goto(el, "setup");
    // Home Assistant's picker reports an emptied field as "no value": that
    // has to be saved as no service, not left out and so kept.
    el.setupForm = { ...el.setupForm, notify: undefined };
    await el.saveSetup();
    expect(saved.setup.notify).to.equal("");
    // And a way to empty it that does not depend on the picker letting go.
    el.setupForm = { ...el.detail.setup };
    await el.updateComplete;
    expect(act(el, "clear-notify").textContent.trim()).to.equal("Send only to the caretakers");
    await click(el, "[data-action='clear-notify']");
    expect(el.setupForm.notify).to.equal("");
    expect(Boolean(act(el, "clear-notify")), "the button once it is empty").to.equal(false);
    await click(el, "[data-action='save']");
    expect(saved.setup.notify).to.equal("");
  });

  it("does not offer to drop the only way a pet with no caretakers is reminded", async () => {
    const detail = { ...DETAIL, patient_type: "dog", person: null,
      setup: { ...DETAIL.setup, patient_type: "dog", notify: "notify" } };
    const { el } = await one({}, sonaStates(), ADMIN, detail);
    await goto(el, "setup");
    expect(Boolean(act(el, "clear-notify"))).to.equal(false);
    expect(text(el)).to.contain("No caretakers are chosen (Pet care tab), so Sonia's reminders go to this service.");
    expect(text(el)).not.to.contain("can be left empty");
  });

  it("does not offer to drop the notify service of someone reminded on their own phone", async () => {
    const { el } = await one({}, sonaStates(), ADMIN);
    await goto(el, "setup");
    expect(Boolean(act(el, "clear-notify"))).to.equal(false);
  });

  it("lets an administrator change setup, and says what turning a feature off removes", async () => {
    let saved: any;
    const detail = { ...DETAIL, setup: { ...DETAIL.setup, pause_switches: true } };
    const { el } = await one({ [`${API}/setup/save`]: (m: any) => { saved = m; return {}; } },
      sonaStates(), ADMIN, detail);
    await goto(el, "setup");
    expect(text(el)).to.contain("Who to notify");
    const offered = [...el.shadowRoot.querySelectorAll("ha-form")].flatMap((f: any) => f.schema.map((x: any) => x.name));
    expect(offered).to.include.members(["pause_switches", "streak"]);
    expect(offered).not.to.include("plan_view"); // never shown anywhere in the panel
    expect(offered).not.to.include("skip_buttons"); // replaced by choosing what was taken when skipping
    el.setupForm = { ...el.setupForm, pause_switches: false, reset_time: "03:00:00" };
    await el.updateComplete;
    expect(text(el)).to.contain("Every paused dose is resumed.");
    await click(el, "[data-action='save']");
    expect(saved.setup).to.deep.include({ pause_switches: false, reset_time: "03:00", patient_type: "person" });
  });
});

describe("Pill Watch panel: redrawing", () => {
  const counted = (el: any) => {
    const render = el.render.bind(el);
    const count = { n: 0 };
    el.render = () => { count.n += 1; return render(); };
    return count;
  };

  it("ignores state changes elsewhere in the house, and follows its own entities", async () => {
    const { el, hass } = await one();
    const count = counted(el);
    el.hass = { ...hass, states: { ...hass.states, "light.kitchen": { state: "on", attributes: {} } } };
    await el.updateComplete;
    expect(count.n).to.equal(0); // someone switched a light on: nothing to redraw
    const taken = { ...hass.states[SWITCH], state: "on" };
    el.hass = { ...el.hass, states: { ...el.hass.states, [SWITCH]: taken } };
    await el.updateComplete;
    expect(count.n).to.equal(1);
    expect(text(el)).to.contain("Taken");
  });

  it("keeps redrawing while a form is on screen, so its pickers stay current", async () => {
    const { el, hass } = await one();
    await goto(el, "alerts");
    const count = counted(el);
    el.hass = { ...hass, states: { ...hass.states, "zone.work": { state: "0", attributes: {} } } };
    await el.updateComplete;
    expect(count.n).to.equal(1);
  });
});

describe("Pill Watch panel: surviving an update", () => {
  it("loads a second time without throwing, and asks for a refresh", async () => {
    // After an update Home Assistant imports the new script into a tab that
    // already defined the element. Defining it again must not throw.
    const messages: string[] = [];
    const root = document.createElement("home-assistant");
    document.body.append(root);
    root.addEventListener("hass-notification", (ev: any) => messages.push(ev.detail.message));
    try {
      const again = "../src/panel.ts?again=1"; // a second copy of the script
      await import(again);
      expect(messages.at(-1)).to.contain("Refresh");
    } finally {
      root.remove();
    }
  });
});
