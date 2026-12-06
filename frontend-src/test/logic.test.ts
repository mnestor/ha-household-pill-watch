import { expect } from "@open-wc/testing";
import {
  allMedications,
  doseStatus,
  doseFormToPayload,
  scheduleText,
  supplyFormToPayload,
  wallTime,
} from "../src/logic.js";

describe("wallTime", () => {
  it("reads the patient's own wall time from scheduled_at", () => {
    expect(wallTime("2026-11-28T20:00:00-07:00", "24h")).to.equal("20:00");
    expect(wallTime("2026-11-28T20:00:00-07:00", "12h")).to.equal("8:00 PM");
    expect(wallTime("2026-11-28T00:05:00-05:00", "12h")).to.equal("12:05 AM");
    expect(wallTime("", "12h")).to.equal("");
  });
});

describe("doseStatus", () => {
  const now = Date.parse("2026-11-28T14:00:00Z"); // 09:00 New York
  const dose = (state: string, attrs: any) => ({ state, attributes: attrs });
  it("orders given > skipped > missed > due > upcoming", () => {
    expect(doseStatus(dose("on", {}), now).key).to.equal("given");
    expect(doseStatus(dose("off", { skipped_today: true }), now).key).to.equal("skipped");
    expect(doseStatus(dose("off", { missed: true }), now).key).to.equal("missed");
    expect(doseStatus(dose("off", { scheduled_at: "2026-11-28T08:00:00-05:00" }), now).key).to.equal("due");
    expect(doseStatus(dose("off", { scheduled_at: "2026-11-28T20:00:00-05:00" }), now).key).to.equal("upcoming");
    expect(doseStatus(dose("off", { paused: true }), now).key).to.equal("paused");
  });
});

describe("scheduleText", () => {
  it("describes each schedule type", () => {
    const all = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
    expect(scheduleText({ schedule_type: "weekdays", days: all })).to.equal("Every day");
    expect(scheduleText({ schedule_type: "weekdays", days: ["mon", "fri"] })).to.equal("Mon, Fri");
    expect(scheduleText({ schedule_type: "weekdays", days: ["sat", "sun"] })).to.equal("Weekends");
    expect(scheduleText({ schedule_type: "weekdays", days: ["mon", "tue", "wed", "thu", "fri"] })).to.equal("Weekdays");
    expect(scheduleText({ schedule_type: "interval", interval_days: 3 })).to.equal("Every 3 days");
    expect(scheduleText({ schedule_type: "cycle", cycle_on: 21, cycle_off: 7 })).to.equal("21 days on, 7 off");
    expect(scheduleText({ schedule_type: "monthly", month_days: [1, 15] })).to.equal("Monthly on 1, 15");
    expect(scheduleText({ schedule_type: "prn" })).to.equal("As needed");
    expect(scheduleText({ schedule_type: "relative", relative_count: 3, relative_offset_hours: 6 }))
      .to.equal("3 a day, 6 h apart");
  });
});

describe("form payloads", () => {
  it("trims a time picker value and drops fields of other schedule types", () => {
    const payload = doseFormToPayload({
      time: "08:00:00", meds: " Vitamin D ", schedule_type: "weekdays",
      days: ["mon"], interval_days: 3, end_date: "",
    });
    expect(payload).to.deep.equal({ time: "08:00", meds: "Vitamin D", schedule_type: "weekdays", days: ["mon"] });
  });

  it("joins medications picked from the list", () => {
    const payload = doseFormToPayload({ time: "08:00", meds: ["Vitamin D", " Magnesium "], schedule_type: "prn" });
    expect(payload.meds).to.equal("Vitamin D, Magnesium");
  });

  it("keeps interval fields for an interval dose", () => {
    const payload = doseFormToPayload({ time: "09:00", meds: "B12", schedule_type: "interval", interval_days: 3, anchor_date: "2026-12-01" });
    expect(payload).to.deep.equal({ time: "09:00", meds: "B12", schedule_type: "interval", interval_days: 3, anchor_date: "2026-12-01" });
  });

  it("sends \"marks itself\" only for a dose with a time of its own, and never asks the amount with it", () => {
    const form = { time: "21:00", meds: "Night pill", days: ["mon"], ask_units: true, auto_mark: true };
    expect(doseFormToPayload({ ...form, schedule_type: "weekdays" }))
      .to.include({ auto_mark: true, ask_units: false });
    expect(doseFormToPayload({ ...form, schedule_type: "weekdays", auto_mark: false }))
      .to.include({ auto_mark: false, ask_units: true });
    expect(doseFormToPayload({ ...form, schedule_type: "relative" })).to.not.have.property("auto_mark");
    expect(doseFormToPayload({ ...form, schedule_type: "prn" })).to.not.have.property("auto_mark");
  });

  it("builds a supply payload with numbers", () => {
    expect(supplyFormToPayload({ supply_med: "Vitamin D", supply_units: "60", supply_per_dose: "1", supply_threshold: "10", supply_refill_to: "60" }))
      .to.deep.equal({ supply_med: "Vitamin D", supply_units: 60, supply_per_dose: 1, supply_threshold: 10, supply_refill_to: 60, supply_unit: "", supply_refill_add: false });
  });
});

describe("allMedications", () => {
  it("lists scheduled and unscheduled medications, scheduled first", () => {
    const doses = [{ meds: "Vitamin D, Magnesium" }];
    const details = [{ med_name: "Ibuprofen" }, { med_name: "Vitamin D" }];
    expect(allMedications(doses, details)).to.deep.equal([
      { name: "Vitamin D", scheduled: true },
      { name: "Magnesium", scheduled: true },
      { name: "Ibuprofen", scheduled: false },
    ]);
  });
});
