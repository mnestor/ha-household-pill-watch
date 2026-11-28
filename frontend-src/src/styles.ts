// How the Pill Watch panel looks. Every value follows DESIGN.md: Home Assistant
// theme variables for colour, 14/16/20 type, a 4px spacing scale, 44px targets.
import { css } from "lit";

export const styles = css`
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
