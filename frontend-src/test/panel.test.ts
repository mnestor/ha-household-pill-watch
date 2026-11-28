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
});
