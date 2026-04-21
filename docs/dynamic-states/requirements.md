# Dynamic States — Requirements

## REQ-DS-001: Three Valid States

`state.pet.currentState` MUST be one of exactly three string values at all times:
- `"normal"`
- `"sick"`
- `"evolved"`

No other value is permitted. On first load, it MUST be initialised to `"normal"`.

---

## REQ-DS-002: Sick State Entry Condition

The pet MUST transition to `"sick"` if and only if, after any tick or care action, any one of the following is true:
- `state.pet.hunger === 0`
- `state.pet.happiness === 0`
- `state.pet.energy === 0`

This check MUST occur via `evaluateState()` immediately after every tick and every care action.

---

## REQ-DS-003: Sick State — Tick Rate Change

On entering Sick state, the current `setInterval` MUST be cleared and a new one started at **3000ms**.

On exiting Sick state, the `setInterval` MUST be cleared and restarted at **5000ms**.

---

## REQ-DS-004: Sick State — Button Availability

On entering Sick state:
- `btn-feed`, `btn-play`, and `btn-rest` MUST have their `disabled` attribute set.
- `btn-medicine` MUST be rendered and enabled.

On exiting Sick state:
- `btn-feed`, `btn-play`, and `btn-rest` MUST have their `disabled` attribute removed.
- `btn-medicine` MUST have its `disabled` attribute set OR be hidden from the DOM.

---

## REQ-DS-005: Medicine Action

When `btn-medicine` is clicked and `state.pet.currentState === "sick"`:
1. `state.pet.hunger` MUST increase by **+10** (capped at 100).
2. `state.pet.happiness` MUST increase by **+10** (capped at 100).
3. `state.pet.energy` MUST increase by **+10** (capped at 100).
4. `evaluateState()` MUST be called immediately after the stat update.
5. Full state MUST be written to localStorage.

---

## REQ-DS-006: Sick State Exit Condition

The pet MUST exit `"sick"` and enter `"normal"` when, after a Medicine action, all of the following are true:
- `state.pet.hunger >= 10`
- `state.pet.happiness >= 10`
- `state.pet.energy >= 10`

The transition MUST NOT occur during tick-based stat decay — only after a Medicine action triggers `evaluateState()`.

---

## REQ-DS-007: Sick Entry Message

On entering Sick state, a visible message MUST be displayed to the user containing the pet's name and the word "sick". Example: `"{petName} is sick! Use Medicine to recover."`

This message MUST appear within 200ms of the state transition. It MUST NOT appear again if the pet is already sick and a tick fires.

---

## REQ-DS-008: Sick Recovery Message

On exiting Sick state, a visible message MUST be displayed containing the pet's name and indicating recovery. Example: `"{petName} is feeling better!"`

This message MUST appear within 200ms of the state transition.

---

## REQ-DS-009: Evolution Entry Condition

The pet MUST transition to `"evolved"` when all of the following are satisfied simultaneously:
- `state.pet.hunger >= 80`
- `state.pet.happiness >= 80`
- `state.pet.energy >= 80`
- The above condition has been continuously true for **≥ 60,000ms** (60 seconds)

**Continuity tracking**: `state.pet.evolutionTimer` is set to `Date.now()` the first time all three stats are ≥ 80 simultaneously (while in Normal state). If any stat falls below 80 before 60 seconds elapses, `evolutionTimer` MUST be reset to `null`.

---

## REQ-DS-010: Evolution Timer Reset on Stat Drop

If `state.pet.currentState === "normal"` and any stat falls below 80 during a tick, `state.pet.evolutionTimer` MUST be reset to `null`. The 60-second countdown restarts from zero the next time all stats simultaneously reach 80.

---

## REQ-DS-011: Evolution Entry Actions

On entering Evolved state:
1. `state.pet.currentState` MUST be set to `"evolved"`.
2. `state.pet.evolutionTimer` MUST be set to `null`.
3. `data-state="evolved"` MUST be applied to the pet container element.
4. A celebration message MUST be displayed: `"✨ {petName} has evolved! ✨"`.
5. A CSS animation on the pet element MUST play for at least **3 seconds**.

---

## REQ-DS-012: Evolution Exit Condition

The pet MUST exit `"evolved"` and return to `"normal"` when, during any tick, any of the following is true:
- `state.pet.hunger < 80`
- `state.pet.happiness < 80`
- `state.pet.energy < 80`

(But if any stat is 0, the transition is to `"sick"`, not `"normal"` — see REQ-DS-013.)

---

## REQ-DS-013: Evolved to Sick Edge Case

If `state.pet.currentState === "evolved"` and any stat reaches 0, the pet MUST transition directly to `"sick"`, bypassing `"normal"`. All Sick state entry actions (REQ-DS-003, REQ-DS-004, REQ-DS-007) apply.

---

## REQ-DS-014: Sick Cannot Evolve

If `state.pet.currentState === "sick"`, the evolution condition MUST NOT be evaluated. `state.pet.evolutionTimer` MUST remain `null` during Sick state.

---

## REQ-DS-015: Visual State Driven by data-state Attribute

The pet container element MUST have a `data-state` attribute that reflects the current state:
- Normal: `data-state="normal"`
- Sick: `data-state="sick"`
- Evolved: `data-state="evolved"`

All state-specific visual changes (colours, animations, overlays) MUST be implemented via CSS selectors targeting this attribute (e.g. `[data-state="sick"] .pet`), NOT via JavaScript inline style manipulation.

---

## REQ-DS-016: evaluateState Called After Every Tick and Action

The function `evaluateState()` (or equivalent state evaluation logic) MUST be called:
- After every tick (after decay is applied and stats are floored)
- After every care action (Feed, Play, Rest, Medicine)

This ensures state transitions are never delayed by more than one event cycle.

---

## REQ-DS-017: State Persisted in localStorage

`state.pet.currentState` and `state.pet.evolutionTimer` MUST both be included in the state object written to `localStorage` after every tick and every action. On page load, both values MUST be restored.

If `evolutionTimer` is restored from localStorage, the 60-second evolution countdown continues from where it left off (i.e. it is not reset on page reload).
