# Care Loop — Feature Plan

## Goal

Give the user three actions — Feed, Play, and Rest — that replenish specific stats. Actions have immediate visible effect, are constrained by the current pet state, and respect the stat ceiling of 100. This is the user's primary means of keeping the pet alive.

---

## User Flow

1. User sees the pet with three visible stat bars (from Living Vitals feature).
2. Three buttons are always visible: **Feed**, **Play**, **Rest**.
3. User presses **Feed**.
   - Hunger increases by the defined Feed amount (capped at 100).
   - The Hunger bar animates to the new width within 200ms.
   - A brief text reaction appears near the pet (e.g. "Yum!").
4. User presses **Play**.
   - Happiness increases by the defined Play amount.
   - The Happiness bar updates and a reaction appears (e.g. "Wheee!").
5. User presses **Rest**.
   - Energy increases by the defined Rest amount.
   - The Energy bar updates and a reaction appears (e.g. "Zzz…").
6. If the pet is in **Sick state**, Feed, Play, and Rest are all disabled except for the designated Recovery Action (see Dynamic States feature). A visual indicator (greyed-out buttons) communicates this.
7. If the pet is in **Evolved state**, all three actions remain enabled with the same amounts. Evolution is maintained — it is not automatic.

---

## Action Definitions

| Action | Button Label | Stat Affected | Amount | Reaction Text |
|---|---|---|---|---|
| Feed | "Feed 🍖" | Hunger | +20 | "Yum!" |
| Play | "Play 🎾" | Happiness | +15 | "Wheee!" |
| Rest | "Rest 💤" | Energy | +25 | "Zzz…" |

**Rationale for asymmetric amounts**: Energy is the slowest-decaying stat (−1/tick), so it benefits least from rest, but infrequent care means it needs a larger boost when finally addressed. Hunger decays fastest (−3/tick), so Feed gives +20 — roughly 6.7 ticks of decay offset. These values are intentionally tuned so a user who checks in every ~30 seconds can keep all stats healthy.

---

## Button State Rules

| Pet State | Feed | Play | Rest |
|---|---|---|---|
| Normal | Enabled | Enabled | Enabled |
| Sick | Disabled | Disabled | Disabled* |
| Evolved | Enabled | Enabled | Enabled |

*During Sick state, only the Recovery Action (defined in the Dynamic States feature) is enabled. Feed, Play, and Rest are all replaced or disabled. The exact Recovery Action button is specified in `dynamic-states/plan.md`.

**Implementation note**: The care-loop feature checks `state.pet.currentState` before applying any action. If the state is `"sick"`, no stat modification occurs, and no reaction text is shown.

---

## Stat Ceiling Enforcement

All care actions MUST apply the ceiling before writing to state:

```javascript
state.pet.hunger = Math.min(100, state.pet.hunger + 20);
```

A care action pressed when a stat is already at 100 has no effect on that stat's value, but the button is still pressable (no disabled state for "full" stats — the user can still press it, the value just doesn't change).

---

## Reaction Text Display

- A reaction text element (e.g. `<span id="reaction">`) is positioned near the pet.
- On any care action, the element's `textContent` is set to the reaction string.
- The element fades out after **1500ms** using a CSS transition on `opacity`.
- If a second action is pressed before the fade completes, the new reaction immediately replaces the old one (no queue).

---

## localStorage Write After Action

After every care action (whether or not the stat actually changed due to ceiling), the full state MUST be written to `localStorage`. This ensures the reaction and updated value are persisted immediately.

---

## Dependencies

- **Depends on**: Living Vitals (Phase 1) — stat values must exist in state
- **Reads from**: `state.pet.currentState`, all three stat values
- **Writes to**: `state.pet.hunger` (Feed), `state.pet.happiness` (Play), `state.pet.energy` (Rest)
- **Blocks**: Dynamic States (Phase 3) partially — Sick state button behaviour is specced here but the state machine is defined in Phase 3
