# Care Loop — Validation

## Overview

Two test levels:

- **Level 1 — Automated Smoke Tests**: Implemented in `tests.js`, run via `runTests()` in the browser console.
- **Level 2 — Manual User Flow Tests**: Human-executed tests for timing, visual feedback, and button state appearance.

---

## Level 1 — Automated Smoke Tests

### T-CL-001 — Feed increases Hunger by 20 (REQ-CL-002)
**Method**: Set `state.pet.currentState = 'normal'`. Set `state.pet.hunger = 50`. Call `applyAction('feed')`. Read `state.pet.hunger`.
**Expected**: `70`.

### T-CL-002 — Play increases Happiness by 15 (REQ-CL-003)
**Method**: Set `state.pet.currentState = 'normal'`. Set `state.pet.happiness = 40`. Call `applyAction('play')`. Read `state.pet.happiness`.
**Expected**: `55`.

### T-CL-003 — Rest increases Energy by 25 (REQ-CL-004)
**Method**: Set `state.pet.currentState = 'normal'`. Set `state.pet.energy = 30`. Call `applyAction('rest')`. Read `state.pet.energy`.
**Expected**: `55`.

### T-CL-004 — Feed caps at 100 (REQ-CL-007)
**Method**: Set `state.pet.hunger = 90`. Call `applyAction('feed')` (+20 would give 110).
**Expected**: `state.pet.hunger === 100`.

### T-CL-005 — Play caps at 100 (REQ-CL-007)
**Method**: Set `state.pet.happiness = 95`. Call `applyAction('play')` (+15 would give 110).
**Expected**: `state.pet.happiness === 100`.

### T-CL-006 — Rest caps at 100 (REQ-CL-007)
**Method**: Set `state.pet.energy = 80`. Call `applyAction('rest')` (+25 would give 105).
**Expected**: `state.pet.energy === 100`.

### T-CL-007 — Sick state blocks Feed (REQ-CL-005)
**Method**: Set `state.pet.currentState = 'sick'`. Set `state.pet.hunger = 30`. Call `applyAction('feed')`. Read `state.pet.hunger`.
**Expected**: `30` (unchanged).

### T-CL-008 — Sick state blocks Play (REQ-CL-005)
**Method**: Set `state.pet.currentState = 'sick'`. Set `state.pet.happiness = 30`. Call `applyAction('play')`. Read `state.pet.happiness`.
**Expected**: `30` (unchanged).

### T-CL-009 — Sick state blocks Rest (REQ-CL-005)
**Method**: Set `state.pet.currentState = 'sick'`. Set `state.pet.energy = 30`. Call `applyAction('rest')`. Read `state.pet.energy`.
**Expected**: `30` (unchanged).

### T-CL-010 — Feed only changes Hunger, not other stats (REQ-CL-010)
**Method**: Record `state.pet.happiness` and `state.pet.energy`. Call `applyAction('feed')`. Read both.
**Expected**: Both values unchanged.

### T-CL-011 — localStorage updated after action (REQ-CL-009)
**Method**: Call `applyAction('feed')`. Parse `localStorage.getItem('tamagotchi_state')`. Read `.pet.hunger`.
**Expected**: Matches `state.pet.hunger` after the action.

### T-CL-012 — Tick interval not reset by care action (REQ-CL-011)
**Method**: Record `state.tick.intervalId` before action. Call `applyAction('play')`. Record `state.tick.intervalId` after.
**Expected**: Both values are identical (interval was not cleared and restarted).

### T-CL-013 — Evolved state does not disable actions (REQ-CL-006)
**Method**: Set `state.pet.currentState = 'evolved'`. Set `state.pet.hunger = 50`. Call `applyAction('feed')`.
**Expected**: `state.pet.hunger === 70` (action applied normally).

---

## Level 2 — Manual User Flow Tests

### MUF-CL-001 — Basic care interaction (REQ-CL-001, REQ-CL-002, REQ-CL-003, REQ-CL-004)
1. Open `index.html` (name already set from a previous session, or create one).
2. Let stats decay until they are all below 90.
3. Click **Feed**.
   - **Verify**: Hunger bar visibly increases.
   - **Verify**: Text "Yum!" appears near the pet within one second of the click.
4. Click **Play**.
   - **Verify**: Happiness bar increases. Text "Wheee!" appears.
5. Click **Rest**.
   - **Verify**: Energy bar increases. Text "Zzz…" appears.

### MUF-CL-002 — Reaction text timing (REQ-CL-008)
1. Click **Feed**.
2. **Verify**: "Yum!" appears immediately.
3. Wait approximately 2 seconds without clicking anything.
4. **Verify**: "Yum!" has faded out (opacity is 0 or element is invisible).
5. Click **Play** while "Yum!" is still fading.
6. **Verify**: "Wheee!" replaces it immediately; fade timer restarts.

### MUF-CL-003 — Sick state button appearance (REQ-CL-005)
1. Open the browser console and run: `state.pet.currentState = 'sick'; renderAll()`
   (or equivalent function that re-renders based on state)
2. **Verify**: Feed, Play, and Rest buttons appear visually different (greyed out, reduced opacity).
3. Click **Feed**.
4. **Verify**: No reaction text appears. No stat changes.
5. Open the console. Confirm `state.pet.hunger` has not changed.

### MUF-CL-004 — Stat ceiling (REQ-CL-007)
1. Open the console and run: `state.pet.hunger = 95; renderAll()`
2. Click **Feed** (which would add +20, reaching 115).
3. **Verify**: Hunger bar shows 100, not 115. Numeric label shows 100.
4. Click **Feed** again.
5. **Verify**: Hunger remains 100.

### MUF-CL-005 — Persistence of care action (REQ-CL-009)
1. Note current Hunger value.
2. Click **Feed**.
3. Note new Hunger value.
4. Reload the page (Ctrl+R / Cmd+R).
5. **Verify**: Hunger is close to the post-Feed value (within one tick of decay).

---

## Validation Test Suite Implementation

All automated tests above are implemented in `tests.js` under the `livingVitalsTests()` and `careLoopTests()` test group functions.

Run all tests at once: `runTests()` in the browser console.

Results format:
```
✅ PASS: T-CL-001 — Feed increases Hunger by 20
❌ FAIL: T-CL-004 — Feed caps at 100 | Expected: 100, Got: 110
...
Summary: 12/13 passed
```
