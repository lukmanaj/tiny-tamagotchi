# Living Vitals — Feature Plan

## Goal

Implement the real-time decay engine that makes the pet feel alive. Three stats — Hunger, Happiness, and Energy — decrease automatically over time on a fixed interval. This is the game's heartbeat: every other feature depends on these values existing and changing predictably.

---

## User Flow

1. User opens `index.html` in a browser for the first time.
2. A name input prompt appears. User enters a name and confirms.
3. The pet is displayed with all three stats initialised at 75.
4. The tick loop starts immediately after name confirmation.
5. Every 5 seconds, each stat decreases by its defined decay rate.
6. Stat bars update visually after every tick.
7. If any stat reaches 0, it stays at 0 (no negative values). The state machine in the Dynamic States feature handles the transition to Sick — this feature only applies the floor.
8. If the user closes the tab and returns, the saved stat values are loaded from localStorage and the tick loop resumes from that point.

---

## Stat Definitions

| Stat | Represents | Starting Value | Decay Per Tick (Normal) | Decay Per Tick (Sick) |
|---|---|---|---|---|
| Hunger | How recently the pet has eaten | 75 | 3 | 5 |
| Happiness | The pet's emotional wellbeing | 75 | 2 | 3 |
| Energy | The pet's physical vitality | 75 | 1 | 2 |

**Note**: Sick-state decay rates are faster to create urgency and incentivise recovery. They are applied by this feature's tick engine; the state check is read from `state.pet.currentState`.

---

## Tick Algorithm

```
every TICK_INTERVAL_MS milliseconds:
  determine currentState from state.pet.currentState
  determine decayRates based on currentState (Normal or Sick)
  
  for each stat in [hunger, happiness, energy]:
    newValue = state.pet[stat] - decayRate[stat]
    state.pet[stat] = max(0, newValue)   // floor at 0
  
  state.tick.lastTick = Date.now()
  save state to localStorage
  re-render stat bars
  trigger state evaluation (handled by Dynamic States feature)
```

**Tick intervals by state**:
- Normal state: 5000ms (5 seconds)
- Sick state: 3000ms (3 seconds)
- Evolved state: 5000ms (same as Normal — evolution is maintained, not free)

When state changes between Normal and Sick (or back), the existing `setInterval` is cleared and a new one is started with the new interval. This prevents tick debt or double-ticking.

---

## Tab Restore / Catch-Up Logic

If the user has the tab in the background or closes and reopens the browser, time will have passed since the last recorded tick. On page load (and on `visibilitychange` to `visible`):

```
elapsedMs = Date.now() - state.tick.lastTick
missedTicks = floor(elapsedMs / TICK_INTERVAL_MS)

if missedTicks > 0:
  apply missedTicks worth of decay (respecting floor of 0)
  update state.tick.lastTick
  save state to localStorage
  re-render
  
cap missedTicks at MAX_CATCH_UP_TICKS (= 720) to prevent a pet being 
instantly zeroed after a very long absence.
  MAX_CATCH_UP_TICKS corresponds to 1 hour at Normal tick rate (5s × 720 = 3600s).
```

This ensures that a pet left overnight does not return to perfect health — absence has consequences — but is not destroyed instantaneously.

---

## First Load vs. Return Visit

| Scenario | Behaviour |
|---|---|
| No `tamagotchi_state` key in localStorage | Show name prompt; initialise all stats to 75; start tick loop after name confirmed |
| `tamagotchi_state` exists and is valid JSON | Skip name prompt; load saved state; apply catch-up ticks; start tick loop |
| `tamagotchi_state` exists but is malformed/corrupted | Treat as first load; clear the key; show name prompt |

---

## Rendering Contract

After every tick, the following DOM updates must occur:

- Each stat bar's width is set to `{statValue}%` (e.g. `style="width: 72%"`)
- Each stat's numeric label is updated to show the current integer value
- The stat bar colour changes at these thresholds:
  - > 50: green (`#4CAF50`)
  - 26–50: amber (`#FF9800`)
  - ≤ 25: red (`#F44336`)

These colour thresholds are purely visual indicators on the Living Vitals display. They do not trigger state changes — state changes are handled by the Dynamic States feature.

---

## Dependencies

- **Blocks**: Care Loop (Phase 2), Dynamic States (Phase 3), Personality (Phase 4)
- **Depends on**: Nothing — this is the foundation feature
- **Reads from**: `state.pet.currentState` to determine which decay rates to apply
- **Writes to**: `state.pet.hunger`, `state.pet.happiness`, `state.pet.energy`, `state.tick.lastTick`
