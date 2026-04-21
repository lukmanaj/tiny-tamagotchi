# Personality & Easter Eggs — Validation

## Overview

Two test levels:

- **Level 1 — Automated Smoke Tests**: Implemented in `tests.js`, callable via `runTests()`. Each test directly invokes the care action handler with controlled preconditions.
- **Level 2 — Manual User Flow Tests**: Human-executed tests to verify the visual appearance and timing of Easter egg reactions in the browser.

---

## Level 1 — Automated Smoke Tests

### T-PE-001 — Session variables initialised to defaults on load (REQ-PE-001)
**Method**: Reload page. Read all five session variables.
**Expected**:
- `state.pet.sessionActionCount === 0`
- `state.pet.nightOwlShown === false`
- `state.pet.lastButton === null`
- `state.pet.consecutiveCount === 0`
- `state.pet.recoveryCount === 0`

### T-PE-002 — EE-001 triggers when Hunger is 100 (REQ-PE-002)
**Method**: Set `state.pet.hunger = 100`. Set `state.pet.currentState = 'normal'`. Call `applyAction('feed')`. Read the displayed reaction text (from `document.getElementById('reaction').textContent` or equivalent).
**Expected**: `"I'm stuffed! 🤢"`.

### T-PE-003 — EE-001 does not fire when Hunger < 100 (REQ-PE-002)
**Method**: Set `state.pet.hunger = 80`. Call `applyAction('feed')`. Read reaction text.
**Expected**: `"Yum!"` (not the overfeeder message).

### T-PE-004 — EE-001 does not modify Hunger (REQ-PE-002, REQ-PE-008)
**Method**: Set `state.pet.hunger = 100`. Call `applyAction('feed')`. Read `state.pet.hunger`.
**Expected**: `100` (unchanged).

### T-PE-005 — EE-002 triggers during night hours on first press (REQ-PE-003)
**Method**: Temporarily override `Date.prototype.getHours` to return `23`. Set `state.pet.nightOwlShown = false`. Call `applyAction('play')`. Read reaction text.
**Expected**: `"You're up late… 🌙"`.
**Cleanup**: Restore `Date.prototype.getHours`.

### T-PE-006 — EE-002 does not repeat after nightOwlShown is true (REQ-PE-003)
**Method**: Set `state.pet.nightOwlShown = true`. Override `getHours` to return `2`. Call `applyAction('play')`. Read reaction text.
**Expected**: `"Wheee!"` (normal Play reaction, not night owl message).

### T-PE-007 — EE-003 counter increments on every care action (REQ-PE-004)
**Method**: Set `state.pet.sessionActionCount = 0`. Call `applyAction('feed')` five times. Read counter.
**Expected**: `5`.

### T-PE-008 — EE-003 triggers on exactly the 20th action (REQ-PE-004)
**Method**: Set `state.pet.sessionActionCount = 19`. Call `applyAction('rest')`. Read reaction text immediately.
**Expected**: `"Wow, you really care! 🥺"`.

### T-PE-009 — EE-003 does not trigger on 21st action (REQ-PE-004)
**Method**: Set `state.pet.sessionActionCount = 20`. Call `applyAction('rest')`. Read reaction text.
**Expected**: `"Zzz…"` (normal Rest reaction).

### T-PE-010 — EE-004 consecutive counter increments (REQ-PE-005)
**Method**: Set `state.pet.lastButton = null`, `state.pet.consecutiveCount = 0`. Call `applyAction('feed')` three times. Read `state.pet.consecutiveCount`.
**Expected**: `3`.

### T-PE-011 — EE-004 counter resets on different button (REQ-PE-005)
**Method**: Set `state.pet.lastButton = 'btn-feed'`, `state.pet.consecutiveCount = 3`. Call `applyAction('play')`. Read `state.pet.consecutiveCount`.
**Expected**: `1`.

### T-PE-012 — EE-004 triggers on 5th consecutive same button (REQ-PE-005)
**Method**: Set `state.pet.lastButton = 'btn-rest'`, `state.pet.consecutiveCount = 4`. Call `applyAction('rest')`. Read reaction text.
**Expected**: `"Okay, okay, I get it! 😵"`.

### T-PE-013 — EE-004 resets consecutiveCount to 1 after trigger (REQ-PE-005)
**Method**: Continue from T-PE-012. Read `state.pet.consecutiveCount`.
**Expected**: `1`.

### T-PE-014 — EE-005 does not trigger on first recovery (REQ-PE-006)
**Method**: Set `state.pet.recoveryCount = 0`. Call `exitSick()`. Read the displayed recovery message.
**Expected**: Contains "feeling better" (standard message), not "tougher than ever".

### T-PE-015 — EE-005 triggers on second recovery (REQ-PE-006)
**Method**: Set `state.pet.recoveryCount = 1`. Call `exitSick()`. Read the displayed message.
**Expected**: Contains "tougher than ever 💪".

### T-PE-016 — Session variables not written to localStorage (REQ-PE-010)
**Method**: Perform 10 care actions. Call `saveState()`. Parse `localStorage.getItem('tamagotchi_state')`. Check for session variable keys.
**Expected**: None of `sessionActionCount`, `nightOwlShown`, `lastButton`, `consecutiveCount`, `recoveryCount` appear as keys in the parsed object.

### T-PE-017 — Priority: EE-001 beats EE-004 (REQ-PE-007)
**Method**: Set `state.pet.hunger = 100`. Set `state.pet.lastButton = 'btn-feed'`, `state.pet.consecutiveCount = 4`. Call `applyAction('feed')` (5th consecutive AND hunger at 100).
**Expected**: Reaction text is `"I'm stuffed! 🤢"` (EE-001, priority 1 wins over EE-004, priority 2).

---

## Level 2 — Manual User Flow Tests

### MUF-PE-001 — EE-001 visual (REQ-PE-002)
1. Let Hunger reach 100 via Feed button presses.
2. Press **Feed** when Hunger shows 100.
3. **Verify**: Reaction text shows `"I'm stuffed! 🤢"` (not "Yum!").
4. **Verify**: Text remains visible for noticeably longer than a normal reaction (~2 seconds).
5. **Verify**: Hunger stat bar stays at 100.

### MUF-PE-002 — EE-003 timing (REQ-PE-004, REQ-PE-011)
1. Press any combination of Feed, Play, Rest buttons 19 times.
2. Press any care button a 20th time.
3. **Verify**: The special message `"Wow, you really care! 🥺"` appears first.
4. **Verify**: After ~1.5 seconds, the normal action reaction text replaces it (e.g. "Yum!" if Feed was pressed).
5. Press the same button again (21st press).
6. **Verify**: Only normal reaction text appears.

### MUF-PE-003 — EE-004 visual (REQ-PE-005)
1. Press **Feed** five times in a row.
2. **Verify**: On the fifth press, reaction text shows `"Okay, okay, I get it! 😵"`.
3. Press **Play** once (resets consecutive counter).
4. Press **Feed** four more times.
5. **Verify**: No special message on the fourth press (counter is only at 4, not 5).
6. Press **Feed** once more (fifth consecutive again).
7. **Verify**: Special message appears again.

### MUF-PE-004 — EE-005 stoic recovery (REQ-PE-006)
1. Let the pet enter Sick state twice and recover both times.
   - Recovery 1: Normal message ("feeling better") should appear.
   - Recovery 2: Verify that `"{petName} is tougher than ever. 💪"` appears instead.
2. **Verify**: The message is visually distinct from the first recovery.

---

## Validation Test Suite Implementation

All Level 1 tests are implemented in `tests.js` under the `personalityTests()` function group, called as part of `runTests()`.

Console output format:
```
✅ PASS: T-PE-002 — EE-001 triggers when Hunger is 100
✅ PASS: T-PE-007 — sessionActionCount increments on every action
❌ FAIL: T-PE-008 — EE-003 triggers on 20th action | Expected: "Wow, you really care! 🥺", Got: "Zzz…"
...
Summary: 16/17 passed
```
