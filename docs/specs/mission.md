# Mission

## Purpose

Tiny Tamagotchi is a single-player, browser-based virtual pet application. Its purpose is to give one user a lightweight, real-time caregiving experience where neglect has visible consequences and consistent care leads to visible reward. The experience is self-contained: no accounts, no servers, no multiplayer.

## Target Audience

A single casual user per browser session. The application assumes no prior knowledge of virtual pets. It must be immediately understandable without a tutorial.

## Problem Being Solved

Most browser-based games require authentication, installation, or complex onboarding. Tiny Tamagotchi provides instant, meaningful interactivity — open the page, name your pet, start caring for it — with persistence handled automatically via the browser's local storage.

## Core Value Proposition

The pet feels alive because its stats decay in real time whether or not the user is actively watching. Care actions have immediate, measurable impact. States change based on objective thresholds, not random events, so the user always understands why their pet is sick or thriving.

---

## Success Criteria

The application succeeds when all of the following are observable:

1. **Real-time decay**: All three stats (Hunger, Happiness, Energy) automatically decrease over time on a fixed interval without any user interaction.
2. **Responsive care**: Each care action (Feed, Play, Rest) increases exactly one stat by a specified amount, does not exceed the stat ceiling of 100, and produces visible UI feedback within 200ms.
3. **State-driven visuals**: The pet's displayed state (Normal, Sick, Evolved) changes automatically based on stat thresholds, without requiring a page refresh.
4. **Persistence across sessions**: Stat values and pet state are restored from localStorage on page load so a pet cared for yesterday continues from where it left off.
5. **Pet evolution**: A pet maintained above the evolution threshold for a defined duration enters the Evolved state permanently (within the session), and the user receives a clear visual acknowledgement.
6. **Sickness and recovery**: A pet with any stat at 0 enters Sick state and can recover via a defined recovery path.

---

## Explicit Scope

### In Scope (Required)

| Feature Area | Specifics |
|---|---|
| Pet identity | One pet per browser session; user assigns a name on first load |
| Stats | Hunger, Happiness, Energy — each on a 0–100 integer scale |
| Decay | Automatic stat reduction on a fixed tick interval |
| Care actions | Feed (restores Hunger), Play (restores Happiness), Rest (restores Energy) |
| States | Normal, Sick, Evolved — with defined entry/exit conditions |
| Recovery | One defined path from Sick back to Normal |
| Persistence | localStorage only; no backend |
| Evolution | One evolution path; no branching evolutions |
| Personality | Easter eggs and quirky reactions beyond the core stat display |

### Explicitly Out of Scope (Not Allowed)

| Excluded Feature | Reason |
|---|---|
| Authentication or user accounts | Out of scope per challenge rules |
| Multiple pets | Out of scope per challenge rules |
| Multiple users | Out of scope per challenge rules |
| Inventory or currency systems | Out of scope per challenge rules |
| Mini-games | Out of scope per challenge rules |
| Social or sharing features | Out of scope per challenge rules |
| Push or browser notifications | Out of scope per challenge rules |
| Admin panel or debug interface | Out of scope per challenge rules |
| Multiple evolution paths or stages | Out of scope per challenge rules |
| Permanent death | Out of scope per challenge rules |
| Backend, API calls, or databases | Not needed; localStorage is sufficient |
| Frameworks requiring a build step (React, Vue, etc.) | Adds complexity without benefit for this scope |

---

## Constraints

- **Tech stack**: Vanilla HTML, CSS, and JavaScript in a single file (`index.html`). No build tools, no npm, no bundlers.
- **Persistence**: `localStorage` only. No cookies, no IndexedDB, no external storage.
- **Single page**: The entire app lives in one HTML file. No routing.
- **Offline capable**: The app must function without any network connection after initial load. No CDN dependencies.
- **Browser support**: Must work in current versions of Chrome, Firefox, and Safari without polyfills.

---

## Definitions

| Term | Definition |
|---|---|
| Tick | One discrete time interval after which stat decay is applied |
| Stat | An integer value between 0 and 100 representing one dimension of the pet's wellbeing |
| Normal state | The default state; no stat has reached 0; evolution threshold has not been held |
| Sick state | The state entered when any stat reaches 0 |
| Evolved state | The state entered when all stats exceed the evolution threshold for a sustained duration |
| Evolution threshold | The minimum stat value (all three stats) required to be maintained for evolution |
| Recovery path | The set of care actions required to exit Sick state |
| Easter egg | A hidden or conditional reaction triggered by a specific user behaviour or stat combination |
