# Household Pill Watch

Medication reminders and pill counts for the people and pets of one household,
as a [Home Assistant](https://www.home-assistant.io/) integration with its own
sidebar panel.

- **Reminders that are hard to miss.** A due dose is repeated until it is marked,
  on the phone of the person it belongs to, with Taken and Skip buttons.
- **They follow you.** Doses use the time zone your phone reports, so 8:00 is 8:00
  wherever you are. Away from home you get one notice, and the repeating reminder
  starts when you are back.
- **Pill counts.** Each medication's supply is counted down as doses are marked.
- **One place to manage it.** Everything is done in the Pill Watch panel; there
  is no YAML to write and no dashboard to build.

<img src="https://raw.githubusercontent.com/mnestor/ha-household-pill-watch/main/images/panel-today.png" alt="The Today tab on a phone, with sample data" width="320">

> **This is a reminder aid, not a medical device.** Try it alongside whatever you
> use now until you trust it, and confirm doses and schedules with your doctor,
> pharmacist or vet.

## Install

Household Pill Watch is installed as a custom repository in Home Assistant's
Marketplace (formerly HACS).

1. Marketplace → the three-dot menu → **Custom repositories**. Add
   `https://github.com/mnestor/ha-household-pill-watch` as an **Integration**.
2. Install **Household Pill Watch** and restart Home Assistant.
3. **Settings → Devices & services → Add integration → Household Pill Watch**,
   once for each person or pet.

Reminders are sent through the Home Assistant Companion app, so each person
needs it on their phone. Sending to an Apple Watch is optional and needs
[Wrist Assistant](https://github.com/NylonDiamond/homeassistant-wrist-assistant).

## Adding a person or pet

The add form asks for a name, a type, and who gets the reminders:

- **A Home Assistant person**: reminders go to their own phone, and doses follow
  that phone's time zone.
- **Caretakers**: for a pet, or a person with no Home Assistant person of their
  own. Choose as many as you need. Whoever is at a reminder place gets the
  repeating reminder; if nobody is, everyone gets one notice and the first one
  back is reminded.
- **Another notify service**, only if neither of those fits.

Everything after that happens in **Pill Watch** in the sidebar. The entry's
**Configure** dialog only changes the linked person and phone.

## The panel

Someone who manages one person or pet lands straight on it; otherwise there is a
list to pick from.

| Tab | What it is for |
|---|---|
| **Today** | The due dose and its one button (Mark taken, or Mark given for a pet), Skip, Undo, and Resume for a paused dose. Medications taken as needed have their own card with Log a dose. A strip says so when reminders are off or in test mode. |
| **Schedule** | Doses, by time. A dose is a time, how it repeats, and the medications or group it holds, with how many of each. |
| **Supplies** | A count for each medication you choose to track. Refill asks how many came and records the date; the estimated run-out date is shown. |
| **Medications** | The list, A to Z, with strength, brand, what it is for, dosage and prescribing doctor. Groups, "Take as needed", rename, stop and delete are here. |
| **Alerts** | Whether reminders are sent and how loudly, whether they name the medications, phone or watch, where, and how often. |
| **Pet care / Caretakers** | Who looks after a pet or a person with no login, and where a pet is (home, travelling, boarded). An administrator chooses the caretakers. |
| **Setup** | Administrators only: type, notify service, optional extras, voice assistants, time format, when the day resets. |

### Groups

A group is a named set of medications with how many of each, such as
"Morning pills": NAC ×1, Milk Thistle ×2. Put the group on a dose and one tap
marks them all; the reminder shows the group's name. Changing what is in a group
applies from the next dose on, and the dose keeps its history.

### Skipping

Skip on a dose of one medication skips it for the day. On a dose of several, it
lists them: tick the ones you did take and the rest are skipped, so their supplies
are not counted down. Nothing ticked skips the whole dose. A skip can be undone.

### A dose that marks itself

For a dose you never miss and only want counted, turn on **Mark it by itself at
its time, with no reminder** on the dose. At its time it is marked taken and
taken off the supply, and nothing is sent for it: no reminder, no away notice,
no "Missed". If its time passes while Home Assistant is down, it is marked when
Home Assistant is back, at the time it was due. Skip it beforehand and it is
left alone; Undo afterwards puts the pill back and stays undone.

Pill Watch cannot know the dose was really taken, so this fits a habit, not a
medication someone needs to be told about. It is not offered for a dose timed
from the last one, or one taken as needed.

### Taken as needed

For something with no schedule, turn on **Take as needed** on the medication.
It gets a Log a dose button on Today, with how many were logged today and when
the last one was, and optional limits (hours apart, a day). Logging asks first,
because it cannot be undone.

### Supplies

A supply belongs to a medication, and doses use it up. How many a dose uses comes
from the dose, then from the group, then from the supply's own "used per dose".
A medication can be tracked before any dose uses it.

## How reminders behave

- **At a reminder place** (Home by default), a due dose is repeated every 10
  minutes until it is marked. Repeats say how overdue it is.
- **Away**, there is one notice, and the repeating reminder starts on return.
- **Far away** (75 miles by default), the reminder asks whether you are
  travelling and offers **Remind me here**, which makes where you are a temporary
  reminder place. Those clear a day after you are back.
- **After the window** (4 hours by default), the dose is recorded as Missed and
  one last notification says so, with Took it late and Skip.
- **Critical alerts** (breaking through silent mode) are a setting, for the phone
  only. A watch reminder cannot break through.
- **Test mode** records every reminder without sending it, for comparing with
  whatever you use now. Today says so while it is on.
- **Hide medication names** makes a reminder say "Time for your 8:00 AM dose"
  instead of what is in it, for a lock screen others can read.

All of these are per person, on the Alerts tab.

## Who can manage whom

The panel is open to every Home Assistant user, and the server decides what each
one sees:

- a user manages the person linked to their own Home Assistant person,
- plus every pet or person they are a caretaker of,
- administrators manage everyone, and are the only ones who see Setup and
  who choose caretakers.

This covers the panel. A person's entities (below) are ordinary Home Assistant
entities: like any others, every Home Assistant user can see them and call
their services.

## Voice assistants

Nothing of a person or pet is exposed to Assist, Alexa or Google Assistant
unless an administrator chooses it in Setup, under **Voice assistants**:

- **Voice assistants can mark**: Nothing, Only doses that use a group, or All
  scheduled doses. A dose is one switch, named by its time and what it holds,
  so with only groups the assistant hears "Evening pills" and never a
  medication's name.
- **Also let them log as-needed medications**: each one's Log button, which
  the assistant knows by the medication's name.

A choice you make afterwards on Home Assistant's own Expose page is kept.
HomeKit Bridge, and Alexa or Google set up in YAML, have their own lists and
are not touched.

## Entities and services

Each person or pet is a device. Its entities can be used in your own automations
and dashboards.

| Entity | What it is |
|---|---|
| `switch.<name>_<time>_<medications>` | One per dose, named when the dose is created; it stays the same entity if the dose's time or medications change later. On means taken today. Attributes include `scheduled_at`, `deadline_at`, `missed`, `next_due_date`, `skipped_today`, `skipped`, `medications`, `amounts`, `auto_mark`. |
| `switch.<name>_skip_next_dose` | Skip the next dose that is not yet due. |
| `number.<name>_<medication>_supply` | The count on hand, with `est_runout_date`, `last_refill` and `low`. |
| `button.<name>_<medication>_refill` | Refill with a full supply. |
| `button.<name>_log_<medication>_dose` | Log one as-needed dose. |
| `sensor.<name>_next_dose`, `sensor.<name>_medications` | The next dose time, and the current medication list. |
| `sensor.<name>_alerts` | The reminder mode (off, shadow for test mode, live), with recent reminders and where the person is. |
| `sensor.<name>_local_time`, `sensor.<name>_time_zone` | The person's own time and zone, from their phone. |
| `binary_sensor.<name>_all_doses_given`, `_needs_attention`, `_supplies_low` | Status at a glance. |
| `select.<name>_alert_to`, `select.<name>_whereabouts` | Phone, watch or both; and where a pet is. |
| `calendar.<name>_medication` | The schedule as a calendar. |

Services, all under `household_pill_watch`: `mark_given` (optionally at a given
time, with a `skipped` list or `units`), `skip_today`, `unskip_today`, `snooze`
and `log_dose`.

Events: `household_pill_watch_dose_given`, `_dose_undone`, `_dose_skipped`,
`_dose_snoozed`, `_dose_logged`, `_supply_refill`, and `household_pill_watch_alert`
for every reminder decision. `_dose_given` carries `auto: true` when the dose
marked itself.

## Development

`scripts/ci-local` runs everything CI runs: lint, the fast suite (`tests/`), the
suite against a real Home Assistant (`tests_ha/`, needs
`pip install -r requirements_test_ha.txt`), the panel build and its browser tests
(`frontend-src/`). The built panel is committed, so run it before every push.

The panel's design rules are in [DESIGN.md](DESIGN.md).

## Acknowledgements

Household Pill Watch started from
[magikh0e/ha-medication-reminder](https://github.com/magikh0e/ha-medication-reminder)
(MIT), whose dose, schedule and supply engine it still builds on. It is now an
independent project: please report problems here, not there.

## License

[MIT](LICENSE)
