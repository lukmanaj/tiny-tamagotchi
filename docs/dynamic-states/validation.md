# Dynamic States — Validation

## Overview

Two test levels:

- **Level 1 — Automated Smoke Tests**: Implemented in `tests.js`, callable via `runTests()`.
- **Level 2 — Manual User Flow Tests**: Human-executed, testing visual transitions, timed conditions, and cross-state behaviour.

---

## Level 1 — Automated Smoke Tests

### T-DS-001 — Initial state is "normal" (REQ-DS-001)
**Method**: Clear localStorage. Reload. Submit name. Read `state.pet.currentState`.
**Expected**: `"normal"`.

### T-DS-002 — Any stat at 0 triggers Sick entry (REQ-DS-002)
**Method**: Set `state.pet.hunger = 0`. Set `state.pet.currentState = 'normal'`. Call `evaluateState()`. Read `state.pet.currentState`.
**Expected**: `"sick"`.
**Repeat for**: `happiness = 0`, `energy = 0` (three sub-assertions).

### T-DS-003 — Sick entry changes tick interval (REQ-DS-003)
**Method**: Set state to Normal. Record `state.tick.intervalId`. Trigger `enterSick()`. Record new `state.tick.intervalId`.
**Expected**: The two IDs differ (old interval cleared, new one started). (Cannot directly verify 3000ms from JS, but ID change confirms restart.)

### T-DS-004 — Sick state disables correct buttons (REQ-DS-004)
**Method**: Trigger `enterSick()`. Read `document.getElementById('btn-feed').disabled`, `btn-play.disabled`, `btn-rest.disabled`, `btn-medicine.disabled`.
**Expected**: feed=true, play=true, rest=true, medicine=false.

### T-DS-005 — Medicine raises all three stats by 10 (REQ-DS-005)
**Method**: Set state to Sick. Set hunger=5, happiness=5, energy=5. Call `applyAction('medicine')`.
**Expected**: hunger=15, happiness=15, energy=15.

### T-DS-006 — Medicine caps at 100 (REQ-DS-005)
**Method**: Set state to Sick. Set hunger=95, happiness=95, energy=95. Call `applyAction('medicine')`.
**Expected**: All three equal 100, not 105.

### T-DS-007 — Recovery from Sick when all stats ≥ 10 (REQ-DS-006)
**Method**: Set state to Sick. Set hunger=5, happiness=5, energy=5. Call `applyAction('medicine')` (gives +10, all reach 15). Read `state.pet.currentState`.
**Expected**: `"normal"`.

### T-DS-008 — No recovery if any stat < 10 after Medicine (REQ-DS-006)
**Method**: Set state to Sick. Set hunger=0, happiness=0, energy=0. Call `applyAction('medicine')` (gives all → 10). Read `state.pet.currentState`.
**Expected**: This edge case: 0 + 10 = 10, which ≥ 10, so the result is `"normal"`. Confirm.
**Boundary sub-test**: Set hunger=0, happiness=0, energy=0 — call medicine — result must be normal (10 ≥ 10).

### T-DS-009 — Evolution timer starts when all stats ≥ 80 (REQ-DS-009)
**Method**: Set state to Normal, evolutionTimer=null. Set all stats to 85. Call `evaluateState()`. Read `state.pet.evolutionTimer`.
**Expected**: A positive timestamp (not null).

### T-DS-010 — Evolution timer resets if stat drops below 80 (REQ-DS-010)
**Method**: Set evolutionTimer to a past timestamp. Set `state.pet.happiness = 79`. Call `evaluateState()`.
**Expected**: `state.pet.evolutionTimer === null`.

### T-DS-011 — Evolution fires after 60s threshold (REQ-DS-009, REQ-DS-011)
**Method**: Set state to Normal. Set all stats to 90. Set `state.pet.evolutionTimer = Date.now() - 61000` (simulating 61s elapsed). Call `evaluateState()`. Read `state.pet.currentState`.
**Expected**: `"evolved"`.

### T-DS-012 — Evolved state exits when stat drops below 80 (REQ-DS-012)
**Method**: Set state to Evolved. Set `state.pet.hunger = 79`. Call `evaluateState()`. Read `state.pet.currentState`.
**Expected**: `"normal"`.

### T-DS-013 — Evolved to Sick if stat hits 0 (REQ-DS-013)
**Method**: Set state to Evolved. Set `state.pet.energy = 0`. Call `evaluateState()`. Read `state.pet.currentState`.
**Expected**: `"sick"` (not `"normal"`).

### T-DS-014 — Evolution not evaluated during Sick state (REQ-DS-014)
**Method**: Set state to Sick. Set all stats to 90. Set evolutionTimer = `Date.now() - 61000`. Call `evaluateState()`.
**Expected**: `state.pet.currentState` remains `"sick"`.

### T-DS-015 — data-state attribute reflects current state (REQ-DS-015)
**Method**: Trigger `enterSick()`. Read `document.querySelector('[data-state]').dataset.state` (or equivalent).
**Expected**: `"sick"`.
**Repeat**: Trigger normal/evolved states and check corresponding attribute values.

### T-DS-016 — State and evolutionTimer persisted in localStorage (REQ-DS-017)
**Method**: Set state to Evolved. Call `saveState()`. Parse `localStorage.getItem('tamagotchi_state')`. Read `.pet.currentState` and `.pet.evolutionTimer`.
**Expected**: `.pet.currentState === "evolved"`, `.pet.evolutionTimer === null` (set to null on evolution entry).

---

## Level 2 — Manual User Flow Tests

### MUF-DS-001 — Sick state visual (REQ-DS-007, REQ-DS-015)
1. Open `index.html`.
2. In the console: `state.pet.hunger = 0; evaluateState(); renderAll()`
3. **Verify**: Pet visually changes (dimmed, red tint or other sick appearance).
4. **Verify**: A message containing the pet's name and "sick" appears on screen.
5. **Verify**: Feed, Play, Rest buttons appear greyed out.
6. **Verify**: A "Give Medicine 💊" button appears.

### MUF-DS-002 — Recovery flow (REQ-DS-006, REQ-DS-008)
1. Continue from MUF-DS-001 (pet is Sick, all stats near 0).
2. Click **Give Medicine 💊** three times.
3. **Verify**: After enough clicks, the pet's visual returns to normal (no red tint).
4. **Verify**: A message containing the pet's name and "better" appears.
5. **Verify**: Feed, Play, Rest buttons are re-enabled.
6. **Verify**: Medicine button disappears or is disabled.

### MUF-DS-003 — Evolution flow (REQ-DS-009, REQ-DS-011)
1. Open the console. Set all stats to 95 and state to normal:
   `state.pet.hunger=95; state.pet.happiness=95; state.pet.energy=95; state.pet.currentState='normal'; state.pet.evolutionTimer=Date.now()-61000; evaluateState(); renderAll()`
2. **Verify**: Pet visual changes to Evolved state (glow, animation, or distinct appearance).
3. **Verify**: A celebration message appears on screen containing the pet's name and "evolved".

### MUF-DS-004 — De-evolution (REQ-DS-012)
1. Continue from MUF-DS-003 (pet is Evolved).
2. Wait until Happiness drops below 80 naturally, OR set in console: `state.pet.happiness=79; evaluateState(); renderAll()`
3. **Verify**: Pet visual returns to Normal appearance (no glow/animation).
4. **Verify**: A message about returning to normal appears.

### MUF-DS-005 — Evolution timer resets on stat drop (REQ-DS-010)
1. Set all stats to 85. Wait 30 seconds.
2. **Verify**: Pet is NOT evolved yet (timer has not reached 60s).
3. Click Play several times until Happiness exceeds 85, then let Happiness drop below 80 via decay.
4. Bring all stats back to 85.
5. **Verify**: Full 60-second countdown resets — pet does NOT evolve until another 60 continuous seconds have elapsed.

---

## Validation Test Suite Implementation

All Level 1 tests are implemented in `tests.js` under the `dynamicStatesTests()` function group, called as part of `runTests()`.

Console output format:
```
✅ PASS: T-DS-002a — Hunger = 0 triggers Sick
✅ PASS: T-DS-002b — Happiness = 0 triggers Sick
✅ PASS: T-DS-002c — Energy = 0 triggers Sick
❌ FAIL: T-DS-011 — Evolution fires after 60s | Expected: "evolved", Got: "normal"
...
Summary: 19/22 passed
```
