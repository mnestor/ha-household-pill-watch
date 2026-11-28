// Household Pill Watch: sidebar panel.
//
// Plain web component, no build step. Reads the integration's entities from the
// `hass` object Home Assistant gives every panel and calls the integration's
// services. All time logic lives in Python: dose switches expose scheduled_at
// (an ISO moment with the patient's own UTC offset), deadline_at and missed,
// so a dose's wall time is read straight from scheduled_at and stays right
// while the patient travels.

const DOMAIN = "household_pill_watch";

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);

// "2026-11-28T20:00:00-05:00" -> "20:00" or "8:00 PM", in the patient's zone.
function wallTime(iso, format) {
  const m = /T(\d{2}):(\d{2})/.exec(iso || "");
  if (!m) return "";
  const h = Number(m[1]);
  if (format === "24h") return `${m[1]}:${m[2]}`;
  return `${((h + 11) % 12) + 1}:${m[2]} ${h < 12 ? "AM" : "PM"}`;
}

function doseStatus(state, now) {
  const a = state.attributes;
  if (a.paused) return ["paused", "Paused"];
  if (state.state === "on") return ["given", "Given"];
  if (a.skipped_today) return ["skipped", "Skipped"];
  if (a.missed) return ["missed", "Missed"];
  if (a.scheduled_at && Date.parse(a.scheduled_at) <= now) return ["due", "Due now"];
  return ["upcoming", "Upcoming"];
}

class HouseholdPillWatchPanel extends HTMLElement {
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first && hass.user?.is_admin) this._loadSettings();
    if (!this._editing) this._render();
  }

  async _loadSettings() {
    try {
      const list = await this._hass.callWS({ type: `${DOMAIN}/settings/get` });
      this._settings = Object.fromEntries(list.map((p) => [p.patient, p]));
    } catch (err) {
      this._settings = {};
    }
    this._render();
  }

  set narrow(value) {
    this._narrow = value;
  }

  set panel(value) {
    this._panel = value;
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
      this.shadowRoot.addEventListener("change", (ev) => this._onChange(ev));
    }
    this._timer = setInterval(() => this._render(), 30000);
    this._render();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
  }

  // Group this integration's entities by patient device.
  _patients() {
    const hass = this._hass;
    const byDevice = new Map();
    for (const entry of Object.values(hass.entities || {})) {
      if (entry.platform !== DOMAIN || !entry.device_id) continue;
      const state = hass.states[entry.entity_id];
      if (!state) continue;
      if (!byDevice.has(entry.device_id)) byDevice.set(entry.device_id, []);
      byDevice.get(entry.device_id).push(state);
    }
    const patients = [];
    for (const [deviceId, states] of byDevice) {
      const device = (hass.devices || {})[deviceId];
      const find = (pred) => states.find(pred);
      patients.push({
        name: device?.name_by_user || device?.name || "Patient",
        doses: states
          .filter((s) => s.entity_id.startsWith("switch.") && s.attributes.medications !== undefined)
          .filter((s) => s.attributes.scheduled_today || s.attributes.schedule_type === "prn")
          .sort((a, b) => String(a.attributes.scheduled_at || a.attributes.dose_time)
            .localeCompare(String(b.attributes.scheduled_at || b.attributes.dose_time))),
        localTime: find((s) => s.entity_id.endsWith("_local_time")),
        timeZone: find((s) => s.entity_id.endsWith("_time_zone")),
        alerts: find((s) => s.entity_id.endsWith("_alerts")),
        skipNext: find((s) => s.entity_id.endsWith("_skip_next_dose")),
        alertTo: find((s) => s.entity_id.endsWith("_alert_to")),
        whereabouts: find((s) => s.entity_id.endsWith("_whereabouts")),
        remindHere: find((s) => s.entity_id.endsWith("_remind_me_here")),
        supplies: states.filter((s) => s.entity_id.startsWith("number.") && s.attributes.medication),
        refills: states.filter((s) => s.entity_id.startsWith("button.") && s.attributes.medication),
        skipButtons: states.filter((s) => s.entity_id.startsWith("button.") && s.entity_id.includes("_skip_")),
      });
    }
    return patients.sort((a, b) => a.name.localeCompare(b.name));
  }

  _skipButtonFor(patient, dose) {
    // Skip buttons are named "Skip <HH:MM> (<meds>)".
    const time = (dose.attributes.dose_time || "").slice(0, 5);
    return patient.skipButtons.find((b) =>
      (b.attributes.friendly_name || "").includes(`Skip ${time}`));
  }

  _render() {
    if (!this.shadowRoot || !this._hass) return;
    const now = Date.now();
    const patients = this._patients();
    const cards = patients.map((p) => this._patientCard(p, now)).join("");
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; padding: 16px; background: var(--primary-background-color);
                color: var(--primary-text-color); font-family: var(--paper-font-body1_-_font-family, sans-serif); }
        header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        h1 { font-size: 24px; margin: 0; font-weight: 400; }
        a.cfg { color: var(--primary-color); text-decoration: none; }
        .grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }
        .card { background: var(--card-background-color); border-radius: 12px; padding: 16px;
                box-shadow: var(--ha-card-box-shadow, 0 1px 3px rgba(0,0,0,.2)); }
        .card h2 { margin: 0 0 4px; font-size: 20px; font-weight: 500; }
        .meta { color: var(--secondary-text-color); font-size: 14px; margin-bottom: 12px; }
        .dose { display: flex; align-items: center; gap: 8px; padding: 8px 0;
                border-top: 1px solid var(--divider-color); }
        .dose .t { width: 72px; font-weight: 500; }
        .dose .m { flex: 1; }
        .pill { font-size: 12px; padding: 2px 8px; border-radius: 10px; }
        .given { background: rgba(76,175,80,.2); } .skipped { background: rgba(158,158,158,.25); }
        .missed { background: rgba(244,67,54,.25); } .due { background: rgba(255,152,0,.3); }
        .upcoming { background: rgba(33,150,243,.15); } .paused { background: rgba(158,158,158,.25); }
        button { background: var(--primary-color); color: var(--text-primary-color, #fff); border: 0;
                 border-radius: 8px; padding: 6px 10px; cursor: pointer; font-size: 13px; }
        button.flat { background: transparent; color: var(--primary-color); }
        .row { display: flex; align-items: center; justify-content: space-between; padding: 6px 0; }
        select { padding: 4px; border-radius: 6px; }
        .section { margin-top: 12px; font-size: 13px; color: var(--secondary-text-color);
                   text-transform: uppercase; letter-spacing: .05em; }
        .empty { color: var(--secondary-text-color); padding: 8px 0; }
        details.settings summary { cursor: pointer; }
        details.settings select[multiple] { min-width: 160px; min-height: 64px; }
        .msg { color: var(--secondary-text-color); font-size: 13px; }
      </style>
      <header>
        <h1>Pill Watch</h1>
        <a class="cfg" href="/config/integrations/integration/${DOMAIN}">Configure</a>
      </header>
      <div class="grid">${cards || '<div class="empty">No patients yet. Add one under Configure.</div>'}</div>`;
  }

  _patientCard(p, now) {
    const tz = p.timeZone?.state;
    const local = p.localTime?.state;
    const a = p.alerts?.attributes || {};
    const where = a.travelling
      ? `Travelling, ${a.miles_from_last_zone ?? "?"} mi from home`
      : a.in_zone ? `At ${esc(a.closest_zone || "home")}` : `Away (closest: ${esc(a.closest_zone || "home")})`;
    const meta = [
      local ? `${esc(local)}${tz ? ` · ${esc(tz)}` : ""}` : "",
      p.alerts ? `Alerts: ${esc(p.alerts.state)} · ${where}` : "",
    ].filter(Boolean).join("<br>");

    const doses = p.doses.length
      ? p.doses.map((d) => this._doseRow(p, d, now)).join("")
      : '<div class="empty">No doses today.</div>';

    const controls = [];
    if (p.skipNext) {
      const target = p.skipNext.attributes.target_dose_time;
      controls.push(`<div class="row"><span>Skip next dose${target ? ` (${esc(target)})` : ""}</span>
        <button class="flat" data-toggle="${p.skipNext.entity_id}">${p.skipNext.state === "on" ? "Cancel" : "Skip next"}</button></div>`);
    }
    for (const sel of [p.alertTo, p.whereabouts]) {
      if (!sel) continue;
      const opts = (sel.attributes.options || []).map((o) =>
        `<option value="${esc(o)}" ${o === sel.state ? "selected" : ""}>${esc(o)}</option>`).join("");
      controls.push(`<div class="row"><span>${esc(sel.attributes.friendly_name?.replace(p.name, "").trim())}</span>
        <select data-select="${sel.entity_id}">${opts}</select></div>`);
    }
    if (p.remindHere) {
      controls.push(`<div class="row"><span>Remind me at this spot</span>
        <button class="flat" data-press="${p.remindHere.entity_id}">Remind me here</button></div>`);
    }

    const supplies = p.supplies.map((s) => {
      const refill = p.refills.find((b) => b.attributes.medication === s.attributes.medication);
      return `<div class="row"><span>${esc(s.attributes.medication)}: ${esc(s.state)}</span>
        ${refill ? `<button class="flat" data-press="${refill.entity_id}">Refill</button>` : ""}</div>`;
    }).join("");

    const settings = this._settingsBlock(p);
    return `<div class="card">
      <h2>${esc(p.name)}</h2>
      <div class="meta">${meta}</div>
      <div class="section">Today</div>${doses}
      ${controls.length ? `<div class="section">Controls</div>${controls.join("")}` : ""}
      ${supplies ? `<div class="section">Supplies</div>${supplies}` : ""}
      ${settings}
    </div>`;
  }

  // Admin-only: this project's settings (alerts, travel, pet care).
  _settingsBlock(p) {
    const info = (this._settings || {})[p.name];
    if (!this._hass.user?.is_admin || !info) return "";
    const s = info.settings;
    const ids = (domain) => Object.keys(this._hass.states).filter((e) => e.startsWith(`${domain}.`));
    const multi = (name, domain, chosen) => `<select multiple data-field="${name}">${ids(domain)
      .map((e) => `<option value="${esc(e)}" ${chosen.includes(e) ? "selected" : ""}>${esc(this._hass.states[e].attributes.friendly_name || e)}</option>`)
      .join("")}</select>`;
    const pet = info.patient_type !== "person";
    return `<details class="settings" data-entry="${esc(info.entry_id)}">
      <summary class="section">Settings</summary>
      <div class="row"><span>Delivery</span><select data-field="delivery">${["off", "shadow", "live"]
        .map((o) => `<option ${o === s.delivery ? "selected" : ""}>${o}</option>`).join("")}</select></div>
      <div class="row"><span>Critical alerts</span><input type="checkbox" data-field="critical" ${s.critical ? "checked" : ""}></div>
      <div class="row"><span>Travel distance (mi)</span><input type="number" min="5" max="2000" step="5" data-field="travel_miles" value="${esc(s.travel_miles)}"></div>
      <div class="row"><span>Alert zones</span>${multi("alert_zones", "zone", s.alert_zones)}</div>
      ${pet ? `<div class="row"><span>Caretakers</span>${multi("caretakers", "person", s.caretakers)}</div>
      <div class="row"><span>Travels with</span><select data-field="travels_with"><option value="">-</option>${ids("person")
        .map((e) => `<option value="${esc(e)}" ${e === s.travels_with ? "selected" : ""}>${esc(this._hass.states[e].attributes.friendly_name || e)}</option>`).join("")}</select></div>` : ""}
      <div class="row"><span class="msg"></span><button data-save="${esc(info.entry_id)}">Save</button></div>
    </details>`;
  }

  async _saveSettings(entryId) {
    const box = this.shadowRoot.querySelector(`details[data-entry="${entryId}"]`);
    const field = (n) => box.querySelector(`[data-field="${n}"]`);
    const selected = (n) => (field(n) ? [...field(n).selectedOptions].map((o) => o.value) : undefined);
    const settings = {
      delivery: field("delivery").value,
      critical: field("critical").checked,
      travel_miles: Number(field("travel_miles").value),
      alert_zones: selected("alert_zones"),
    };
    if (field("caretakers")) {
      settings.caretakers = selected("caretakers");
      settings.travels_with = field("travels_with").value || null;
    }
    const msg = box.querySelector(".msg");
    try {
      await this._hass.callWS({ type: `${DOMAIN}/settings/update`, entry_id: entryId, settings });
      msg.textContent = "Saved";
      this._editing = false;
      await this._loadSettings();
    } catch (err) {
      msg.textContent = err?.message || "Could not save";
    }
  }

  _doseRow(p, d, now) {
    const a = d.attributes;
    const [cls, label] = doseStatus(d, now);
    const time = a.scheduled_at ? wallTime(a.scheduled_at, a.time_format) : esc(a.dose_time || "");
    const skip = this._skipButtonFor(p, d);
    let actions = "";
    if (cls === "given") {
      actions = `<button class="flat" data-off="${d.entity_id}">Undo</button>`;
    } else if (cls !== "paused" && cls !== "skipped") {
      actions = `<button data-on="${d.entity_id}">Taken</button>
        <button class="flat" data-skip="${d.entity_id}" ${skip ? `data-skipbtn="${skip.entity_id}"` : ""}>Skip</button>`;
    }
    return `<div class="dose"><span class="t">${esc(time)}</span>
      <span class="m">${esc(a.medications)}</span>
      <span class="pill ${cls}">${label}</span>${actions}</div>`;
  }

  _onClick(ev) {
    if (ev.target.closest("details.settings")) this._editing = true;
    const el = ev.target.closest("button");
    if (!el) return;
    if (el.dataset.save) {
      this._saveSettings(el.dataset.save);
      return;
    }
    const hass = this._hass;
    if (el.dataset.on) hass.callService("switch", "turn_on", { entity_id: el.dataset.on });
    else if (el.dataset.off) hass.callService("switch", "turn_off", { entity_id: el.dataset.off });
    else if (el.dataset.skip) hass.callService(DOMAIN, "skip_today", { entity_id: el.dataset.skip });
    else if (el.dataset.toggle) hass.callService("switch", "toggle", { entity_id: el.dataset.toggle });
    else if (el.dataset.press) hass.callService("button", "press", { entity_id: el.dataset.press });
  }

  _onChange(ev) {
    const el = ev.target;
    if (el.dataset?.field) {
      this._editing = true;
      return;
    }
    if (el.dataset?.select) {
      this._hass.callService("select", "select_option", {
        entity_id: el.dataset.select, option: el.value,
      });
    }
  }
}

customElements.define("household-pill-watch-panel", HouseholdPillWatchPanel);
