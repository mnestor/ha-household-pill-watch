# Design System: Household Pill Watch panel

Character: a household utility inside Home Assistant. It should read as part of
Home Assistant, calm and plain, where the next dose and its one button are the
loudest things on the screen.

Extracted from `frontend-src/src/panel.ts` on 2026-11-28. The panel lives inside
Home Assistant, so every colour is a Home Assistant theme variable: the user's
theme (light, dark, custom) decides the actual value. Hex values below are Home
Assistant's default light theme, used as the fallback and to check contrast.

## Color
- `--primary-background-color` #fafafa: page. `--card-background-color` #ffffff: cards.
- `--primary-text-color` #212121: all body text AND every button label. Labels never take a theme colour, because a user theme can make that colour unreadable.
- `--secondary-text-color` #727272: metadata only (4.8:1 on a card). Never for a medication name or a time.
- `--divider-color` #e0e0e0: row separators only.
- accent `--primary-color` #03a9f4: the primary action's fill tint and border, the active tab, links. As text on a card it is 2.6:1, so it is never the only carrier of a label.
- danger `--error-color` #db4437: destructive button border, error banner, Missed and Low chips. As text on a card it is 4.3:1, so destructive labels stay in `--primary-text-color` with a danger border.
- `--success-color` #43a047, `--warning-color` #ffa600, `--info-color` #039be5: status chips only, never decoration.
- Tints are derived, never new hex: `color-mix(in srgb, <token> N%, transparent)`.

## Typography
- Family: Home Assistant's own body font (`--ha-font-family-body`, Roboto), loaded by the Home Assistant frontend; the panel loads no font. It must look native.
- Scale: 14px metadata and chips / 16px body, buttons, inputs / 20px page title. Nothing under 14px: this is read on a phone, and 16px inputs stop iOS zooming on focus.
- Weights: 400 body, 500 times and section headings, 600 the primary action's label.

## Spacing
- Base unit 4px; scale 4 / 8 / 12 / 16 / 24px.
- Rhythm: 8px inside a row, 12px between a row's lines, 16px card padding and between cards. Tight within a dose, generous between doses.
- Every tappable control is at least 44px tall.

## Shape and elevation
- Radii: 12px cards (`--ha-card-border-radius`), 8px buttons and inputs, 999px chips.
- Separation: Home Assistant's card (its border or shadow from the theme) plus 1px dividers between rows. No extra shadows.

## States
- Hover: background `color-mix(in srgb, var(--primary-text-color) 6%, transparent)` over the control's own fill.
- Focus: 2px outline in `--primary-color` with 2px offset, on every button, tab, row and select (`:focus-visible`).
- Disabled: 50% opacity, default cursor, no hover change. A control is disabled while its own action is in flight.
- Pending: the control's label stays; it is disabled until the reply, then a toast confirms.

## Status and badges
Each chip is its label in `--primary-text-color` on a tint, so status never rests on colour alone.
- Taken: text #212121 on success 25%, 12.3:1 (dark theme 9.0:1)
- Due now, reminder sent: on warning 30%, 13.1:1 (dark 6.8:1)
- Missed, Low: on error 25%, 11.4:1 (dark 10.0:1)
- Upcoming, notice, travel: on info 20%, 12.9:1 (dark 9.8:1)
- Skipped, Paused, Not scheduled: on `--secondary-background-color`, 15.0:1

## Components
- Button, primary (one per row or form): fill `color-mix(primary 22%, transparent)`, 2px `--primary-color` border, label 600 in `--primary-text-color`.
- Button, secondary: transparent, 1px border in `--primary-text-color` at 50% (3.2:1 on a card; the divider colour is too faint to mark a control).
- Button, destructive: transparent, 1px `--error-color` border. Always confirms, and sits apart from the primary.
- Button, quiet (Undo, Cancel): no border, underlined label.
- Row: line one is what it is (time, medication, chip); line two is what you can do. On a phone the two lines stack; from 600px they sit side by side.
- Forms: Home Assistant's `ha-form`, grouped under plain headings with one line of helper text per group.

## Voice
- Plain and short. Sentence case. Verbs on buttons ("Mark taken", "Skip today", "Save alerts").
- "Taken" for people, "Given" for pets. "Person or pet", never "patient", in anything a user reads.
- Say what will happen, with the numbers ("The count goes from 42 to 60").
