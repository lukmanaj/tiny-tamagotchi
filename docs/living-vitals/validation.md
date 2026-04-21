# Living Vitals — Validation

## Overview

Two levels of testing are used:

- **Level 1 — Automated Smoke Tests**: Run via `runTests()` in the browser console (see `tests.js`). Each test maps to a specific requirement ID from `requirements.md`. Pass/fail is logged to the console.
- **Level 2 — Manual User Flow Tests**: Step-by-step instructions a human tester follows in the browser. These test timing, visual appearance, and persistence — things that are impractical to automate in a single-file app without a test runner.

---

## Level 1 — Automated Smoke Tests

All tests below are implemented in `tests.js`. Call `runTests()` in the browser console to execute.

Each test references the requirement it validates.

### T-LV-001 — Default stat initialisation (REQ-LV-001)
**Method**: Clear localStorage. Reload the app. After name submission, read `state.pet.hunger`, `state.pet.happiness`, `state.pet.energy`.
**Expected**: All three equal `75`.
**Pass condition**: `assert(state.pet.hunger === 75)` etc.

### T-LV-002 — Name is stored before tick starts (REQ-LV-002)
**Method**: Clear localStorage. Reload. Confirm that `state.tick.intervalId` is `null` before name is submitted. Submit name. Confirm `state.tick.intervalId` is a positive integer.
**Expected**: Tick loop starts only after name submission.

### T-LV-003 — Single tick decrements correct amounts in Normal state (REQ-LV-005)
**Method**: Set state to Normal. Record stat values. Manually call the tick function once. Read stat values again.
**Expected**: Hunger decreased by 3, Happiness by 2, Energy by 1.
**Pass condition**: `assert(hunger_after === hunger_before - 3)` etc.

### T-LV-004 — Single tick decrements correct amounts in Sick state (REQ-LV-006)
**Method**: Set `state.pet.currentState = 'sick'`. Record stat values. Manually call the tick function once.
**Expected**: Hunger decreased by 5, Happiness by 3, Energy by 2.

### T-LV-005 — Stat floor at 0 (REQ-LV-007)
**Method**: Set `state.pet.hunger = 2`. Set state to Normal. Call tick function once (decay = 3, would give −1).
**Expected**: `state.pet.hunger === 0` (not −1).

### T-LV-006 — Stat ceiling at 100 (REQ-LV-008)
**Method**: Set `state.pet.hunger = 99`. Call `applyAction('feed')` (or equivalent) which adds more than 1.
**Expected**: `state.pet.hunger === 100` (not > 100).

### T-LV-007 — localStorage written after tick (REQ-LV-009)
**Method**: Manually call tick function. Read `localStorage.getItem('tamagotchi_state')`.
**Expected**: Parsed JSON matches current `state.pet` values.

### T-LV-008 — Corrupted localStorage triggers fallback (REQ-LV-010)
**Method**: Write `localStorage.setItem('tamagotchi_state', 'not json')`. Call the state-loading function.
**Expected**: State is reinitialised to defaults; localStorage key is cleared or overwritten.

### T-LV-009 — Catch-up tick calculation (REQ-LV-011)
**Method**: Set `state.tick.lastTick = Date.now() - 25000` (5 missed ticks at 5000ms). Call catch-up function.
**Expected**: Each stat decreased by exactly 5 ticks' worth of Normal decay (Hunger −15, Happiness −10, Energy −5), floored at 0.

### T-LV-010 — Catch-up tick cap (REQ-LV-011)
**Method**: Set `state.tick.lastTick = Date.now() - (1000 * 60 * 60 * 24)` (24 hours ago — would be 17,280 ticks at 5000ms). Call catch-up function.
**Expected**: At most 720 ticks applied; no stat goes below 0.

### T-LV-011 — Stat bar colour thresholds (REQ-LV-013)
**Method**: Set `state.pet.hunger = 80`. Call render. Read computed background colour of hunger bar.
**Expected**: Green (`#4CAF50`).
**Repeat**: Set hunger to `40`. Expected: Amber (`#FF9800`). Set to `10`. Expected: Red (`#F44336`).

### T-LV-012 — Tick timestamp updated (REQ-LV-014)
**Method**: Record `Date.now()` before calling tick. Call tick. Check `state.tick.lastTick`.
**Expected**: `state.tick.lastTick >= timestampBefore`.

### T-LV-013 — No negative values in localStorage (REQ-LV-015)
**Method**: Set `state.pet.hunger = 1`. Call tick function three times (decay: −3 per tick → would reach −2, −5).
**Expected**: `localStorage` value for hunger is `0`, not negative.

---

## Level 2 — Manual User Flow Tests

These tests are performed by a human in the browser without modifying any code.

### MUF-LV-001 — First load experience (REQ-LV-001, REQ-LV-002)
1. Open a private/incognito browser window.
2. Open `index.html`.
3. **Verify**: A name prompt appears and no stat bars are visible yet.
4. Enter the name "Zuko" and confirm.
5. **Verify**: Stat bars appear. All three show a value of 75.
6. **Verify**: The name "Zuko" is displayed somewhere on the page.

### MUF-LV-002 — Real-time stat decay (REQ-LV-003, REQ-LV-005, REQ-LV-013)
1. Continue from MUF-LV-001 or load with existing state.
2. Watch the stat bars for 30 seconds without pressing any buttons.
3. **Verify**: All three stat bars visibly decrease during this time.
4. **Verify**: Hunger decreases faster than Energy (i.e. Hunger bar is shorter than Energy bar after 30s, assuming equal start).
5. **Verify**: At least one stat bar changes colour from green to amber when it crosses below 51.

### MUF-LV-003 — Persistence across reload (REQ-LV-009, REQ-LV-010)
1. Load the app and note the current values of all three stats.
2. Reload the page (Cmd+R / Ctrl+R).
3. **Verify**: The name prompt does NOT appear.
4. **Verify**: All three stats are close to (within one tick of) the values noted before reload.
5. **Verify**: The pet name is still displayed.

### MUF-LV-004 — Absence has consequences (REQ-LV-011)
1. Load the app. Note stat values.
2. Open the browser console. Run: `localStorage.setItem('tamagotchi_state', JSON.stringify({...JSON.parse(localStorage.getItem('tamagotchi_state')), tick: {...JSON.parse(localStorage.getItem('tamagotchi_state')).tick, lastTick: Date.now() - 60000}}))`
   (This simulates the app being closed for 60 seconds — 12 missed ticks at 5000ms.)
3. Reload the page.
4. **Verify**: Stats are noticeably lower than they were before (Hunger should be ~36 lower, Happiness ~24, Energy ~12 — floored at 0).

### MUF-LV-005 — Stat floor visual confirmation (REQ-LV-007, REQ-LV-013)
1. Use the console to set `state.pet.hunger = 0` and trigger a re-render.
2. **Verify**: The Hunger stat bar shows 0 width and displays the value 0.
3. **Verify**: The stat bar colour is red.
4. Wait 10 seconds.
5. **Verify**: Hunger remains at 0 (does not go negative; bar does not disappear or error).

---

## Validation Test Suite Implementation

The automated tests above are fully implemented in `tests.js`. To run:

1. Open `index.html` in a browser.
2. Open the browser console (F12).
3. Run: `runTests()`

The function logs each test result as `✅ PASS: T-LV-XXX — [description]` or `❌ FAIL: T-LV-XXX — [description] | Expected: X, Got: Y`.

A final summary line reports total pass/fail counts.
