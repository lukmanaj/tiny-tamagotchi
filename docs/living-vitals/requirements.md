# Living Vitals — Requirements

## REQ-LV-001: Default Stat Initialisation

On first load (no valid `tamagotchi_state` key in localStorage), all three stats MUST be initialised to exactly **75**.

- Hunger = 75
- Happiness = 75
- Energy = 75

These values MUST be written to localStorage before the tick loop starts.

---

## REQ-LV-002: Name Assignment

On first load, the application MUST display a name input field before rendering any stat bars or starting the tick loop.

The tick loop MUST NOT start until the user has submitted a non-empty name string.

The name MUST be stored in `state.pet.name` and persisted to localStorage.

The name input field MUST NOT appear again after the name has been assigned and persisted.

---

## REQ-LV-003: Tick Interval — Normal and Evolved State

When `state.pet.currentState` is `"normal"` or `"evolved"`, the tick interval MUST be **5000ms** (5 seconds).

Tolerance: ±150ms per tick (due to browser timer imprecision).

---

## REQ-LV-004: Tick Interval — Sick State

When `state.pet.currentState` is `"sick"`, the tick interval MUST be **3000ms** (3 seconds).

Tolerance: ±150ms per tick.

When the pet transitions into Sick state, the current interval MUST be cleared (`clearInterval`) and a new interval MUST be started at 3000ms before the next tick fires.

When the pet exits Sick state, the current interval MUST be cleared and restarted at 5000ms.

---

## REQ-LV-005: Normal Decay Rates

In Normal (or Evolved) state, per tick:

| Stat | Decrement |
|---|---|
| Hunger | −3 |
| Happiness | −2 |
| Energy | −1 |

---

## REQ-LV-006: Sick Decay Rates

In Sick state, per tick:

| Stat | Decrement |
|---|---|
| Hunger | −5 |
| Happiness | −3 |
| Energy | −2 |

---

## REQ-LV-007: Stat Floor

No stat value MAY fall below **0** at any point.

The floor MUST be applied in the tick algorithm using `Math.max(0, newValue)` (or equivalent) before the value is stored or rendered.

---

## REQ-LV-008: Stat Ceiling

No stat value MAY exceed **100** at any point.

The ceiling MUST be applied using `Math.min(100, newValue)` (or equivalent) before the value is stored or rendered. (The ceiling is most relevant for care actions in Phase 2, but the constraint applies globally.)

---

## REQ-LV-009: localStorage Write After Every Tick

The full `state` object MUST be serialised to JSON and written to `localStorage` under the key `"tamagotchi_state"` after every tick, before the next tick fires.

---

## REQ-LV-010: localStorage Read on Page Load

On page load, the application MUST attempt to read `"tamagotchi_state"` from localStorage.

If the key exists and its value is valid JSON matching the expected state schema, the parsed object MUST be used as the initial state.

If the key does not exist, or is not valid JSON, or is missing required fields, the application MUST fall back to default initialisation (see REQ-LV-001) and clear the corrupted key.

---

## REQ-LV-011: Catch-Up Ticks on Page Load

On page load, after reading state from localStorage, the application MUST calculate the number of ticks that would have fired during the time the tab was closed:

```
missedTicks = Math.floor((Date.now() - state.tick.lastTick) / TICK_INTERVAL_MS)
```

`TICK_INTERVAL_MS` is determined by the state stored in localStorage (`"sick"` → 3000, otherwise → 5000).

The application MUST apply at most **MAX_CATCH_UP_TICKS = 720** missed ticks.

Each missed tick MUST apply the correct decay rates for the stored state (not the current computed state).

After applying catch-up ticks, the state MUST be saved to localStorage before the live tick loop starts.

---

## REQ-LV-012: Catch-Up on Tab Restore

When `document.visibilityState` changes to `"visible"`, the application MUST:

1. Clear the current tick interval.
2. Calculate and apply catch-up ticks (same algorithm as REQ-LV-011).
3. Restart the tick interval.

This prevents tick debt from accumulating while the tab is backgrounded.

---

## REQ-LV-013: Stat Bar Rendering

After every tick, the following DOM updates MUST occur within one JavaScript event loop turn (synchronously after the tick function runs):

- Each stat bar element's `style.width` MUST be set to `"${statValue}%"`.
- Each stat label element's `textContent` MUST be set to the current integer value.
- Each stat bar's background colour MUST reflect the following thresholds:

| Stat Value | Colour | Hex |
|---|---|---|
| > 50 | Green | `#4CAF50` |
| 26–50 | Amber | `#FF9800` |
| ≤ 25 | Red | `#F44336` |

---

## REQ-LV-014: Tick Timestamp

`state.tick.lastTick` MUST be set to `Date.now()` at the end of every tick, immediately before writing to localStorage.

On first load, `state.tick.lastTick` MUST be set to `Date.now()` at the moment the tick loop first starts (after name is confirmed).

---

## REQ-LV-015: No Negative Stat Values in Storage

The value stored in localStorage for any stat MUST always be a non-negative integer in the range [0, 100]. Values outside this range stored in localStorage are considered corrupted and trigger REQ-LV-010's fallback.
