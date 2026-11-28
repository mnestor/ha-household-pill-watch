import { expect, fixture, html } from "@open-wc/testing";
import "../src/panel.js";
import { DETAIL, PATIENT, mockHass, sonaStates } from "./mock-hass.js";

const API = "household_pill_watch";

async function mount(handlers: Record<string, any>, states = sonaStates(), user?: any) {
  const mock = mockHass(handlers, states, user);
  const el: any = await fixture(html`<household-pill-watch-panel .hass=${mock.hass}></household-pill-watch-panel>`);
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
  return { el, ...mock };
}

const text = (el: any) => el.shadowRoot.textContent.replace(/\s+/g, " ");

describe("Pill Watch panel", () => {
  it("shows an empty state that points to Settings to add a patient", async () => {
    const { el } = await mount({ [`${API}/patients`]: [] });
    expect(text(el)).to.contain("No patients you can manage yet");
    const link = el.shadowRoot.querySelector("a[href='/config/integrations/integration/household_pill_watch']");
    expect(link).to.exist;
  });

  it("lists my patients with today's status", async () => {
    const { el } = await mount({ [`${API}/patients`]: [PATIENT] });
    expect(text(el)).to.contain("Sonia");
    expect(text(el)).to.contain("1 due");
  });

  it("opens a patient on Today with doses and alert history", async () => {
    const { el, sent } = await mount({ [`${API}/patients`]: [PATIENT], [`${API}/patient`]: DETAIL });
    await el.openPatient("e-sonia");
    await el.updateComplete;
    expect(sent.at(-1)).to.deep.include({ type: `${API}/patient`, entry_id: "e-sonia" });
    const t = text(el);
    expect(t).to.contain("8:00 AM");
    expect(t).to.contain("Vitamin D");
    expect(t).to.contain("Due now");
    expect(t).to.contain("Recent alerts");
  });

  it("marks a dose taken", async () => {
    const { el, services } = await mount({ [`${API}/patients`]: [PATIENT], [`${API}/patient`]: DETAIL });
    await el.openPatient("e-sonia");
    await el.updateComplete;
    el.shadowRoot.querySelector("[data-action='taken']").click();
    expect(services.at(-1)).to.deep.equal(["switch", "turn_on", { entity_id: "switch.sonia_8_00_am_vitamin_d" }]);
  });

  it("adds a dose from the Schedule tab", async () => {
    let saved: any;
    const { el, sent } = await mount({
      [`${API}/patients`]: [PATIENT],
      [`${API}/patient`]: DETAIL,
      [`${API}/dose/save`]: (msg: any) => { saved = msg; return { doses: [] }; },
    });
    await el.openPatient("e-sonia");
    el.tab = "schedule";
    await el.updateComplete;
    el.editDose(null);
    el.form = { time: "20:00:00", meds: "Magnesium", schedule_type: "weekdays", days: ["mon", "tue"] };
    await el.saveDose();
    expect(saved).to.deep.include({ type: `${API}/dose/save`, entry_id: "e-sonia" });
    expect(saved.dose).to.deep.equal({ time: "20:00", meds: "Magnesium", schedule_type: "weekdays", days: ["mon", "tue"] });
    expect(saved.index).to.equal(undefined);
    expect(sent.at(-1).type).to.equal(`${API}/patient`); // reloaded after saving
  });

  it("shows the server's error when a save is rejected", async () => {
    const { el } = await mount({
      [`${API}/patients`]: [PATIENT],
      [`${API}/patient`]: DETAIL,
      [`${API}/dose/save`]: () => new Error("time: invalid_time"),
    });
    await el.openPatient("e-sonia");
    el.tab = "schedule";
    el.editDose(0);
    el.form = { ...el.form, time: "25:00" };
    await el.saveDose();
    await el.updateComplete;
    expect(text(el)).to.contain("time: invalid_time");
  });

  it("edits an existing dose by index", async () => {
    let saved: any;
    const { el } = await mount({
      [`${API}/patients`]: [PATIENT],
      [`${API}/patient`]: DETAIL,
      [`${API}/dose/save`]: (msg: any) => { saved = msg; return {}; },
    });
    await el.openPatient("e-sonia");
    el.editDose(0);
    expect(el.form.meds).to.deep.equal(["Vitamin D"]);
    el.form = { ...el.form, time: "09:00" };
    await el.saveDose();
    expect(saved.index).to.equal(0);
    expect(saved.dose.time).to.equal("09:00");
  });

  it("saves alert settings and reminder settings", async () => {
    const calls: string[] = [];
    const { el } = await mount({
      [`${API}/patients`]: [PATIENT],
      [`${API}/patient`]: DETAIL,
      [`${API}/settings/update`]: (m: any) => { calls.push(m.settings.delivery); return {}; },
      [`${API}/reminder/save`]: (m: any) => { calls.push(String(m.reminder.nag_interval)); return {}; },
    });
    await el.openPatient("e-sonia");
    el.tab = "alerts";
    await el.updateComplete;
    el.alertsForm = { ...el.alertsForm, delivery: "live", nag_interval: 15 };
    await el.saveAlerts();
    expect(calls).to.deep.equal(["live", "15"]);
  });

  it("only shows Pet care for pets", async () => {
    const { el } = await mount({ [`${API}/patients`]: [PATIENT], [`${API}/patient`]: DETAIL });
    await el.openPatient("e-sonia");
    await el.updateComplete;
    expect(text(el)).not.to.contain("Pet care");
    el.detail = { ...DETAIL, patient_type: "cat" };
    await el.updateComplete;
    expect(text(el)).to.contain("Pet care");
  });

  it("adds a medication that is not on the schedule yet", async () => {
    let saved: any;
    const { el } = await mount({
      [`${API}/patients`]: [PATIENT],
      [`${API}/patient`]: DETAIL,
      [`${API}/medication/save`]: (m: any) => { saved = m; return {}; },
    });
    await el.openPatient("e-sonia");
    el.tab = "medications";
    await el.updateComplete;
    const add = [...el.shadowRoot.querySelectorAll("button")].find((b: any) => b.textContent.includes("Add medication"));
    expect(add).to.exist;
    el.editMedication(null);
    el.form = { med_name: " Ibuprofen ", strength: "200 mg" };
    await el.saveMedication();
    expect(saved.medication).to.deep.include({ med_name: "Ibuprofen", strength: "200 mg" });
  });

  it("shows saved medications that are not scheduled", async () => {
    const { el } = await mount({
      [`${API}/patients`]: [PATIENT],
      [`${API}/patient`]: { ...DETAIL, medications: [...DETAIL.medications, { med_name: "Ibuprofen" }] },
    });
    await el.openPatient("e-sonia");
    el.tab = "medications";
    await el.updateComplete;
    expect(text(el)).to.contain("Ibuprofen");
    expect(text(el)).to.contain("Not scheduled");
  });

  it("offers known medications in the dose editor", async () => {
    const { el } = await mount({
      [`${API}/patients`]: [PATIENT],
      [`${API}/patient`]: { ...DETAIL, medications: [...DETAIL.medications, { med_name: "Ibuprofen" }] },
    });
    await el.openPatient("e-sonia");
    el.tab = "schedule";
    el.editDose(null);
    const meds = el.doseSchema().find((f: any) => f.name === "meds");
    expect(meds.selector.select.multiple).to.equal(true);
    expect(meds.selector.select.custom_value).to.equal(true);
    expect(meds.selector.select.options).to.deep.equal(["Vitamin D", "Ibuprofen"]);
  });

  it("shows every person and pet as one row in a list", async () => {
    const cat = { ...PATIENT, entry_id: "e-cat", patient: "Whiskers", patient_type: "cat",
      entities: { ...PATIENT.entities, dose_switches: [] } };
    const { el } = await mount({ [`${API}/patients`]: [PATIENT, cat] });
    const rows = el.shadowRoot.querySelectorAll(".patient-list .patient-row");
    expect(rows.length).to.equal(2);
    expect(el.shadowRoot.querySelector(".grid")).to.equal(null); // no card grid
    expect(rows[0].textContent).to.contain("Sonia");
    expect(rows[0].textContent).to.contain("1 due");
    expect(rows[1].textContent).to.contain("Whiskers");
    expect(rows[1].textContent).to.contain("cat");
    expect(rows[1].textContent).to.contain("No doses today");
  });

  it("shows the next dose time on a row and opens the patient when tapped", async () => {
    const states = sonaStates();
    states["switch.sonia_8_00_pm_magnesium"] = {
      entity_id: "switch.sonia_8_00_pm_magnesium",
      state: "off",
      attributes: { medications: "Magnesium", scheduled_today: true,
        scheduled_at: "2099-11-28T20:00:00-05:00", time_format: "12h" },
    };
    const patient = { ...PATIENT, entities: { ...PATIENT.entities,
      dose_switches: [...PATIENT.entities.dose_switches, "switch.sonia_8_00_pm_magnesium"] } };
    const { el, sent } = await mount(
      { [`${API}/patients`]: [patient], [`${API}/patient`]: DETAIL }, states);
    const row = el.shadowRoot.querySelector(".patient-row");
    expect(row.textContent).to.contain("Next 8:00 PM");
    row.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(sent.at(-1)).to.deep.include({ type: `${API}/patient`, entry_id: "e-sonia" });
  });

  // --- failures are visible and recoverable ---------------------------------------

  it("says the load failed, instead of claiming there are no patients, and can retry", async () => {
    let fail = true;
    const { el } = await mount({ [`${API}/patients`]: () => (fail ? new Error("offline") : [PATIENT]) });
    expect(text(el)).to.contain("Couldn't load Pill Watch");
    expect(text(el)).not.to.contain("No patients you can manage yet");
    fail = false;
    el.shadowRoot.querySelector("[data-action='retry']").click();
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(text(el)).to.contain("Sonia");
  });

  it("shows why a patient could not be opened", async () => {
    const { el } = await mount({ [`${API}/patients`]: [PATIENT], [`${API}/patient`]: () => new Error("gone") });
    await el.openPatient("e-sonia");
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("[role='alert']").textContent).to.contain("gone");
  });

  it("shows the error when a delete is rejected", async () => {
    const confirm = window.confirm;
    window.confirm = () => true;
    try {
      const { el } = await mount({
        [`${API}/patients`]: [PATIENT], [`${API}/patient`]: DETAIL,
        [`${API}/dose/remove`]: () => new Error("No such dose"),
      });
      await el.openPatient("e-sonia");
      el.tab = "schedule";
      await el.deleteDose(0);
      await el.updateComplete;
      expect(el.shadowRoot.querySelector("[role='alert']").textContent).to.contain("No such dose");
    } finally {
      window.confirm = confirm;
    }
  });

  it("shows the error when marking a dose fails", async () => {
    const { el, hass } = await mount({ [`${API}/patients`]: [PATIENT], [`${API}/patient`]: DETAIL });
    hass.callService = async () => { throw { message: "Entity unavailable" }; };
    await el.openPatient("e-sonia");
    await el.updateComplete;
    el.shadowRoot.querySelector("[data-action='taken']").click();
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("[role='alert']").textContent).to.contain("Entity unavailable");
  });

  // --- every dose action can be undone ---------------------------------------------

  it("lets a skipped dose be un-skipped", async () => {
    const states = sonaStates();
    states["switch.sonia_8_00_am_vitamin_d"].attributes.skipped_today = true;
    const { el, services } = await mount({ [`${API}/patients`]: [PATIENT], [`${API}/patient`]: DETAIL }, states);
    await el.openPatient("e-sonia");
    await el.updateComplete;
    el.shadowRoot.querySelector("[data-action='unskip']").click();
    expect(services.at(-1)).to.deep.equal([API, "unskip_today", { entity_id: "switch.sonia_8_00_am_vitamin_d" }]);
  });

  it("asks before a refill, with the numbers, and does nothing when declined", async () => {
    const confirm = window.confirm;
    let asked = "";
    window.confirm = (q?: string) => { asked = q || ""; return false; };
    try {
      const { el, services } = await mount({ [`${API}/patients`]: [PATIENT], [`${API}/patient`]: DETAIL });
      await el.openPatient("e-sonia");
      el.tab = "supplies";
      await el.updateComplete;
      el.shadowRoot.querySelector("[data-action='refill']").click();
      expect(asked).to.contain("Vitamin D");
      expect(asked).to.contain("42");
      expect(asked).to.contain("60");
      expect(services.length).to.equal(0);
    } finally {
      window.confirm = confirm;
    }
  });

  // --- trip spots ---------------------------------------------------------------------

  it("saves a trip spot and says which one", async () => {
    const toasts: string[] = [];
    const { el, sent } = await mount({
      [`${API}/patients`]: [PATIENT], [`${API}/patient`]: DETAIL,
      [`${API}/place/add`]: { place: { name: "Trip spot 1" }, places: [] },
    });
    el.addEventListener("hass-notification", (ev: any) => toasts.push(ev.detail.message));
    await el.openPatient("e-sonia");
    await el.updateComplete;
    el.shadowRoot.querySelector("[data-action='remind-here']").click();
    await new Promise((r) => setTimeout(r, 0));
    expect(sent.at(-1)).to.deep.include({ type: `${API}/place/add`, entry_id: "e-sonia" });
    expect(toasts.at(-1)).to.contain("Trip spot 1");
  });

  it("lists saved trip spots on Alerts and removes one", async () => {
    const states = sonaStates();
    states["sensor.sonia_alerts"].attributes.places = [{ name: "Trip spot 1", added: "2026-11-27T19:00:00-07:00" }];
    const { el, sent } = await mount({
      [`${API}/patients`]: [PATIENT], [`${API}/patient`]: DETAIL,
      [`${API}/place/remove`]: { places: [] },
    }, states);
    await el.openPatient("e-sonia");
    el.tab = "alerts";
    await el.updateComplete;
    expect(text(el)).to.contain("Trip spot 1");
    const confirm = window.confirm;
    window.confirm = () => true;
    el.shadowRoot.querySelector("[data-action='remove-place']").click();
    window.confirm = confirm;
    await new Promise((r) => setTimeout(r, 0));
    expect(sent.at(-1)).to.deep.include({ type: `${API}/place/remove`, entry_id: "e-sonia", index: 0 });
  });

  // --- forms carry every saved field ---------------------------------------------------

  it("names its dropdowns for screen readers", async () => {
    const { el } = await mount({ [`${API}/patients`]: [PATIENT], [`${API}/patient`]: DETAIL });
    await el.openPatient("e-sonia");
    await el.updateComplete;
    const select = el.shadowRoot.querySelector("select");
    expect(select.getAttribute("aria-label")).to.equal("Alert to");
  });

  it("edits a dose's amount settings and a supply's cost and refills", async () => {
    let dose: any, supply: any;
    const { el } = await mount({
      [`${API}/patients`]: [PATIENT],
      [`${API}/patient`]: { ...DETAIL,
        doses: [{ ...DETAIL.doses[0], dose_units: 2, ask_units: true }],
        supplies: [{ ...DETAIL.supplies[0], supply_cost: 0.25, supply_refills: 3 }] },
      [`${API}/dose/save`]: (m: any) => { dose = m.dose; return {}; },
      [`${API}/supply/save`]: (m: any) => { supply = m.supply; return {}; },
    });
    await el.openPatient("e-sonia");
    el.editDose(0);
    expect(el.doseSchema().map((f: any) => f.name)).to.include.members(["dose_units", "ask_units"]);
    await el.saveDose();
    expect(dose).to.deep.include({ dose_units: 2, ask_units: true });
    el.editSupply("Vitamin D");
    await el.saveSupply();
    expect(supply).to.deep.include({ supply_cost: 0.25, supply_refills: 3 });
  });
});
