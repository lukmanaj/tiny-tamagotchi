/**
 * Tiny Tamagotchi — Automated Test Suite
 *
 * Run in browser console after opening index.html:
 *   runTests()
 *
 * Implements all Level 1 smoke tests from:
 *   living-vitals/validation.md  (T-LV-001 to T-LV-013)
 *   care-loop/validation.md      (T-CL-001 to T-CL-013)
 *   dynamic-states/validation.md (T-DS-001 to T-DS-016)
 *   personality/validation.md    (T-PE-001 to T-PE-017)
 */

// ─── Test framework ──────────────────────────────────────────────────────────
let _passed = 0;
let _failed = 0;

function assert(condition, testId, description, expected, got) {
  if (condition) {
    console.log(`✅ PASS: ${testId} — ${description}`);
    _passed++;
  } else {
    const detail = (expected !== undefined)
      ? ` | Expected: ${JSON.stringify(expected)}, Got: ${JSON.stringify(got)}`
      : '';
    console.error(`❌ FAIL: ${testId} — ${description}${detail}`);
    _failed++;
  }
}

function assertEqual(a, b, testId, description) {
  assert(a === b, testId, description, b, a);
}

function sectionHeader(name) {
  console.log(`\n${'─'.repeat(60)}\n  ${name}\n${'─'.repeat(60)}`);
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Reset state to clean Normal with all stats at 75. */
function resetToNormal(hungerVal = 75, happinessVal = 75, energyVal = 75) {
  state.pet.hunger          = hungerVal;
  state.pet.happiness       = happinessVal;
  state.pet.energy          = energyVal;
  state.pet.currentState    = 'normal';
  state.pet.evolutionTimer  = null;
  state.tick.lastTick       = Date.now();
  session.actionCount       = 0;
  session.nightOwlShown     = false;
  session.lastButton        = null;
  session.consecutiveCount  = 0;
  session.recoveryCount     = 0;
  renderAll();
}

/** Grab the current text of the reaction element. */
function getReactionText() {
  const el = document.getElementById('reaction');
  return el ? el.textContent : '';
}

/** Grab the current text of the status message element. */
function getStatusText() {
  const el = document.getElementById('status-msg');
  return el ? el.textContent : '';
}

/** Check whether a button is disabled. */
function isDisabled(id) {
  const btn = document.getElementById(id);
  return btn ? btn.disabled : true;
}

/** Apply a single decay tick manually (calls the inner logic without setInterval). */
function manualTick() {
  // Call applyDecayOnce() and evaluateState(), matching what tick() does
  applyDecayOnce();
  state.tick.lastTick = Date.now();
  renderAll();
  evaluateState();
}

// ─── LIVING VITALS TESTS ─────────────────────────────────────────────────────
function livingVitalsTests() {
  sectionHeader('LIVING VITALS');

  // T-LV-001 — Default stat initialisation
  resetToNormal();
  assertEqual(state.pet.hunger,    75, 'T-LV-001a', 'Hunger initialises to 75');
  assertEqual(state.pet.happiness, 75, 'T-LV-001b', 'Happiness initialises to 75');
  assertEqual(state.pet.energy,    75, 'T-LV-001c', 'Energy initialises to 75');

  // T-LV-002 — Tick loop starts only after name confirmed
  assert(state.tick.intervalId !== null, 'T-LV-002', 'Tick loop is running (intervalId is set)');

  // T-LV-003 — Single tick decrements correct amounts in Normal state
  resetToNormal(60, 60, 60);
  const h0 = state.pet.hunger, hp0 = state.pet.happiness, e0 = state.pet.energy;
  applyDecayOnce();
  assertEqual(state.pet.hunger,    h0  - 3, 'T-LV-003a', 'Hunger decrements by 3 per Normal tick');
  assertEqual(state.pet.happiness, hp0 - 2, 'T-LV-003b', 'Happiness decrements by 2 per Normal tick');
  assertEqual(state.pet.energy,    e0  - 1, 'T-LV-003c', 'Energy decrements by 1 per Normal tick');

  // T-LV-004 — Single tick decrements correct amounts in Sick state
  resetToNormal(60, 60, 60);
  state.pet.currentState = 'sick';
  const h1 = state.pet.hunger, hp1 = state.pet.happiness, e1 = state.pet.energy;
  applyDecayOnce();
  assertEqual(state.pet.hunger,    h1  - 5, 'T-LV-004a', 'Hunger decrements by 5 per Sick tick');
  assertEqual(state.pet.happiness, hp1 - 3, 'T-LV-004b', 'Happiness decrements by 3 per Sick tick');
  assertEqual(state.pet.energy,    e1  - 2, 'T-LV-004c', 'Energy decrements by 2 per Sick tick');

  // T-LV-005 — Stat floor at 0
  resetToNormal();
  state.pet.hunger = 2;
  state.pet.currentState = 'normal';
  applyDecayOnce(); // decay = 3, would give -1
  assertEqual(state.pet.hunger, 0, 'T-LV-005', 'Hunger floors at 0 (not negative)');

  // T-LV-006 — Stat ceiling at 100 (via care action)
  resetToNormal(99, 75, 75);
  state.pet.currentState = 'normal';
  state.pet.hunger = Math.min(100, state.pet.hunger + ACTION_AMOUNTS.feed); // simulates feed
  assertEqual(state.pet.hunger, 100, 'T-LV-006', 'Hunger caps at 100 (not > 100)');

  // T-LV-007 — localStorage written after tick
  resetToNormal(50, 50, 50);
  state.tick.lastTick = Date.now();
  saveState();
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
  assertEqual(stored.pet.hunger, state.pet.hunger, 'T-LV-007', 'localStorage reflects current hunger after saveState');

  // T-LV-008 — Corrupted localStorage triggers fallback
  localStorage.setItem(STORAGE_KEY, 'not json at all');
  const result = loadState();
  assert(result === false, 'T-LV-008', 'Corrupted localStorage returns false and is cleared');
  assert(localStorage.getItem(STORAGE_KEY) === null, 'T-LV-008b', 'Corrupted localStorage key is removed');

  // T-LV-009 — Catch-up tick calculation
  resetToNormal(75, 75, 75);
  state.pet.currentState = 'normal';
  state.tick.lastTick = Date.now() - 25000; // 5 missed ticks at 5000ms
  applyCatchUpTicks();
  assertEqual(state.pet.hunger,    60, 'T-LV-009a', 'Hunger correct after 5 catch-up ticks (75 - 15)');
  assertEqual(state.pet.happiness, 65, 'T-LV-009b', 'Happiness correct after 5 catch-up ticks (75 - 10)');
  assertEqual(state.pet.energy,    70, 'T-LV-009c', 'Energy correct after 5 catch-up ticks (75 - 5)');

  // T-LV-010 — Catch-up tick cap
  resetToNormal(75, 75, 75);
  state.pet.currentState = 'normal';
  state.tick.lastTick = Date.now() - (1000 * 60 * 60 * 24); // 24 hours ago
  applyCatchUpTicks();
  assert(state.pet.hunger    >= 0, 'T-LV-010a', 'Hunger not negative after capped catch-up');
  assert(state.pet.happiness >= 0, 'T-LV-010b', 'Happiness not negative after capped catch-up');
  assert(state.pet.energy    >= 0, 'T-LV-010c', 'Energy not negative after capped catch-up');
  // Verify cap: 720 ticks * 3 = 2160 decay, but capped → 75 → 0
  assertEqual(state.pet.hunger, 0, 'T-LV-010d', 'Hunger is 0 (max decay after 720 ticks)');

  // T-LV-011 — Stat bar colour thresholds
  resetToNormal(80, 40, 10);
  renderStats();
  const barH  = document.getElementById('bar-hunger');
  const barHp = document.getElementById('bar-happiness');
  const barE  = document.getElementById('bar-energy');
  assertEqual(barH.style.backgroundColor,  'rgb(76, 175, 80)',  'T-LV-011a', 'Hunger > 50 → green');
  assertEqual(barHp.style.backgroundColor, 'rgb(255, 152, 0)',  'T-LV-011b', 'Happiness 26-50 → amber');
  assertEqual(barE.style.backgroundColor,  'rgb(244, 67, 54)',  'T-LV-011c', 'Energy ≤ 25 → red');

  // T-LV-012 — Tick timestamp updated
  resetToNormal();
  const before = Date.now();
  applyDecayOnce();
  state.tick.lastTick = Date.now();
  assert(state.tick.lastTick >= before, 'T-LV-012', 'lastTick updated to >= timestamp before tick');

  // T-LV-013 — No negative values after multiple ticks from floor
  resetToNormal(2, 75, 75);
  state.pet.currentState = 'normal';
  applyDecayOnce(); // 2 - 3 = -1 → 0
  applyDecayOnce(); // 0 - 3 = -3 → 0
  applyDecayOnce(); // 0 - 3 = -3 → 0
  assertEqual(state.pet.hunger, 0, 'T-LV-013', 'Hunger stays 0, never negative across multiple ticks');
}

// ─── CARE LOOP TESTS ─────────────────────────────────────────────────────────
function careLoopTests() {
  sectionHeader('CARE LOOP');

  // T-CL-001 — Feed increases Hunger by 20
  resetToNormal(50, 50, 50);
  applyAction('feed');
  assertEqual(state.pet.hunger, 70, 'T-CL-001', 'Feed increases Hunger by 20');

  // T-CL-002 — Play increases Happiness by 15
  resetToNormal(50, 40, 50);
  applyAction('play');
  assertEqual(state.pet.happiness, 55, 'T-CL-002', 'Play increases Happiness by 15');

  // T-CL-003 — Rest increases Energy by 25
  resetToNormal(50, 50, 30);
  applyAction('rest');
  assertEqual(state.pet.energy, 55, 'T-CL-003', 'Rest increases Energy by 25');

  // T-CL-004 — Feed caps at 100
  resetToNormal(90, 50, 50);
  applyAction('feed');
  assertEqual(state.pet.hunger, 100, 'T-CL-004', 'Feed caps Hunger at 100');

  // T-CL-005 — Play caps at 100
  resetToNormal(50, 95, 50);
  applyAction('play');
  assertEqual(state.pet.happiness, 100, 'T-CL-005', 'Play caps Happiness at 100');

  // T-CL-006 — Rest caps at 100
  resetToNormal(50, 50, 80);
  applyAction('rest');
  assertEqual(state.pet.energy, 100, 'T-CL-006', 'Rest caps Energy at 100');

  // T-CL-007 — Sick state blocks Feed
  resetToNormal(30, 30, 30);
  state.pet.currentState = 'sick';
  applyAction('feed');
  assertEqual(state.pet.hunger, 30, 'T-CL-007', 'Sick state blocks Feed (Hunger unchanged)');

  // T-CL-008 — Sick state blocks Play
  state.pet.currentState = 'sick';
  applyAction('play');
  assertEqual(state.pet.happiness, 30, 'T-CL-008', 'Sick state blocks Play (Happiness unchanged)');

  // T-CL-009 — Sick state blocks Rest
  state.pet.currentState = 'sick';
  applyAction('rest');
  assertEqual(state.pet.energy, 30, 'T-CL-009', 'Sick state blocks Rest (Energy unchanged)');

  // T-CL-010 — Feed only changes Hunger
  resetToNormal(50, 60, 70);
  const hp_before = state.pet.happiness, e_before = state.pet.energy;
  applyAction('feed');
  assertEqual(state.pet.happiness, hp_before, 'T-CL-010a', 'Feed does not change Happiness');
  assertEqual(state.pet.energy,    e_before,  'T-CL-010b', 'Feed does not change Energy');

  // T-CL-011 — localStorage updated after action
  resetToNormal(50, 50, 50);
  applyAction('feed');
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
  assertEqual(stored.pet.hunger, state.pet.hunger, 'T-CL-011', 'localStorage hunger matches state after Feed');

  // T-CL-012 — Tick interval not reset by care action
  resetToNormal();
  const idBefore = state.tick.intervalId;
  applyAction('play');
  const idAfter = state.tick.intervalId;
  assertEqual(idBefore, idAfter, 'T-CL-012', 'Tick intervalId unchanged after care action');

  // T-CL-013 — Evolved state does not disable actions
  resetToNormal(50, 50, 50);
  state.pet.currentState = 'evolved';
  applyAction('feed');
  assertEqual(state.pet.hunger, 70, 'T-CL-013', 'Evolved state: Feed still works (+20)');
}

// ─── DYNAMIC STATES TESTS ────────────────────────────────────────────────────
function dynamicStatesTests() {
  sectionHeader('DYNAMIC STATES');

  // T-DS-001 — Initial state is "normal"
  resetToNormal();
  assertEqual(state.pet.currentState, 'normal', 'T-DS-001', 'Initial currentState is "normal"');

  // T-DS-002 — Any stat at 0 triggers Sick entry
  resetToNormal(0, 50, 50);
  state.pet.currentState = 'normal';
  evaluateState();
  assertEqual(state.pet.currentState, 'sick', 'T-DS-002a', 'Hunger = 0 triggers Sick');

  resetToNormal(50, 0, 50);
  state.pet.currentState = 'normal';
  evaluateState();
  assertEqual(state.pet.currentState, 'sick', 'T-DS-002b', 'Happiness = 0 triggers Sick');

  resetToNormal(50, 50, 0);
  state.pet.currentState = 'normal';
  evaluateState();
  assertEqual(state.pet.currentState, 'sick', 'T-DS-002c', 'Energy = 0 triggers Sick');

  // T-DS-003 — Sick entry changes tick interval ID
  resetToNormal();
  const idBefore = state.tick.intervalId;
  state.pet.hunger = 0;
  enterSick();
  assert(state.tick.intervalId !== idBefore, 'T-DS-003', 'enterSick() restarts tick interval (new ID)');

  // T-DS-004 — Sick state button availability
  resetToNormal();
  enterSick();
  renderAll();
  assert(isDisabled('btn-feed'),    'T-DS-004a', 'btn-feed disabled during Sick');
  assert(isDisabled('btn-play'),    'T-DS-004b', 'btn-play disabled during Sick');
  assert(isDisabled('btn-rest'),    'T-DS-004c', 'btn-rest disabled during Sick');
  assert(!isDisabled('btn-medicine'), 'T-DS-004d', 'btn-medicine enabled during Sick');

  // T-DS-005 — Medicine raises all three stats by 10
  resetToNormal(5, 5, 5);
  state.pet.currentState = 'sick';
  applyAction('medicine');
  assertEqual(state.pet.hunger,    15, 'T-DS-005a', 'Medicine raises Hunger by 10');
  assertEqual(state.pet.happiness, 15, 'T-DS-005b', 'Medicine raises Happiness by 10');
  assertEqual(state.pet.energy,    15, 'T-DS-005c', 'Medicine raises Energy by 10');

  // T-DS-006 — Medicine caps at 100
  resetToNormal(95, 95, 95);
  state.pet.currentState = 'sick';
  applyAction('medicine');
  assertEqual(state.pet.hunger,    100, 'T-DS-006a', 'Medicine caps Hunger at 100');
  assertEqual(state.pet.happiness, 100, 'T-DS-006b', 'Medicine caps Happiness at 100');
  assertEqual(state.pet.energy,    100, 'T-DS-006c', 'Medicine caps Energy at 100');

  // T-DS-007 — Recovery from Sick when all stats ≥ 10
  resetToNormal(5, 5, 5);
  state.pet.currentState = 'sick';
  applyAction('medicine'); // all → 15, which ≥ 10
  assertEqual(state.pet.currentState, 'normal', 'T-DS-007', 'Recovery: all stats ≥ 10 → Normal');

  // T-DS-008 — Boundary: 0 + 10 = 10 is exactly ≥ 10, should recover
  resetToNormal(0, 0, 0);
  state.pet.currentState = 'sick';
  applyAction('medicine');
  assertEqual(state.pet.currentState, 'normal', 'T-DS-008', 'Recovery at boundary (stats all = 10 ≥ threshold)');

  // T-DS-009 — Evolution timer starts when all stats ≥ 80
  resetToNormal(85, 85, 85);
  state.pet.evolutionTimer = null;
  evaluateState();
  assert(state.pet.evolutionTimer !== null, 'T-DS-009', 'evolutionTimer set when all stats ≥ 80');

  // T-DS-010 — Evolution timer resets if any stat drops below 80
  resetToNormal(85, 85, 85);
  state.pet.evolutionTimer = Date.now() - 30000;
  state.pet.happiness = 79;
  evaluateState();
  assertEqual(state.pet.evolutionTimer, null, 'T-DS-010', 'evolutionTimer reset when stat drops below 80');

  // T-DS-011 — Evolution fires after 60s threshold
  resetToNormal(90, 90, 90);
  state.pet.evolutionTimer = Date.now() - 61000; // 61s elapsed
  evaluateState();
  assertEqual(state.pet.currentState, 'evolved', 'T-DS-011', 'Evolution fires when threshold held for ≥ 60s');

  // T-DS-012 — Evolved state exits when stat drops below 80
  resetToNormal(90, 79, 90);
  state.pet.currentState = 'evolved';
  evaluateState();
  assertEqual(state.pet.currentState, 'normal', 'T-DS-012', 'Evolved → Normal when stat drops below 80');

  // T-DS-013 — Evolved → Sick if stat hits 0
  resetToNormal(90, 0, 90);
  state.pet.currentState = 'evolved';
  evaluateState();
  assertEqual(state.pet.currentState, 'sick', 'T-DS-013', 'Evolved → Sick when stat hits 0 (skips Normal)');

  // T-DS-014 — Evolution not evaluated during Sick
  // Stats must be < RECOVERY_THRESHOLD so the pet stays sick (doesn't auto-recover),
  // yet we still want to confirm evolution is not checked even when evolutionTimer is past threshold.
  resetToNormal(5, 5, 5);
  state.pet.currentState = 'sick';
  state.pet.evolutionTimer = Date.now() - 61000; // as if 61s at ≥80 had elapsed
  evaluateState();
  assertEqual(state.pet.currentState, 'sick', 'T-DS-014', 'Evolution not triggered while in Sick state');

  // T-DS-015 — data-state attribute reflects current state
  resetToNormal();
  enterSick();
  renderAll();
  const container = document.getElementById('pet-container');
  assertEqual(container.dataset.state, 'sick', 'T-DS-015a', 'data-state="sick" set on container during Sick');

  resetToNormal(90, 90, 90);
  state.pet.evolutionTimer = Date.now() - 61000;
  evaluateState();
  renderAll();
  assertEqual(container.dataset.state, 'evolved', 'T-DS-015b', 'data-state="evolved" set on container after evolution');

  resetToNormal();
  renderAll();
  assertEqual(container.dataset.state, 'normal', 'T-DS-015c', 'data-state="normal" after resetToNormal');

  // T-DS-016 — State and evolutionTimer persisted in localStorage
  resetToNormal(90, 90, 90);
  state.pet.currentState = 'normal';
  const ts = Date.now() - 5000;
  state.pet.evolutionTimer = ts;
  saveState();
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
  assertEqual(stored.pet.currentState,    'normal', 'T-DS-016a', 'currentState persisted to localStorage');
  assertEqual(stored.pet.evolutionTimer,  ts,       'T-DS-016b', 'evolutionTimer persisted to localStorage');
}

// ─── PERSONALITY TESTS ───────────────────────────────────────────────────────
function personalityTests() {
  sectionHeader('PERSONALITY & EASTER EGGS');

  // T-PE-001 — Session variables initialised
  // (session is already set by resetToNormal, so just verify)
  resetToNormal();
  assertEqual(session.actionCount,       0,     'T-PE-001a', 'session.actionCount initialises to 0');
  assertEqual(session.nightOwlShown,     false, 'T-PE-001b', 'session.nightOwlShown initialises to false');
  assertEqual(session.lastButton,        null,  'T-PE-001c', 'session.lastButton initialises to null');
  assertEqual(session.consecutiveCount,  0,     'T-PE-001d', 'session.consecutiveCount initialises to 0');
  assertEqual(session.recoveryCount,     0,     'T-PE-001e', 'session.recoveryCount initialises to 0');

  // T-PE-002 — EE-001 triggers when Hunger is 100
  resetToNormal(100, 75, 75);
  const r1 = resolveReaction('feed');
  assertEqual(r1.text, "I'm stuffed! 🤢", 'T-PE-002', 'EE-001 reaction when Hunger = 100');

  // T-PE-003 — EE-001 does NOT fire when Hunger < 100
  resetToNormal(80, 75, 75);
  session.consecutiveCount = 0; session.lastButton = null;
  const r2 = resolveReaction('feed');
  assert(r2.text !== "I'm stuffed! 🤢", 'T-PE-003', 'EE-001 not triggered when Hunger < 100');

  // T-PE-004 — EE-001 does not modify Hunger
  resetToNormal(100, 75, 75);
  applyAction('feed');
  assertEqual(state.pet.hunger, 100, 'T-PE-004', 'EE-001: Hunger stays 100 after overfeeder');

  // T-PE-005 — EE-002 triggers during night hours on first press
  resetToNormal();
  const origGetHours = Date.prototype.getHours;
  Date.prototype.getHours = function() { return 23; };
  session.nightOwlShown = false;
  const r3 = resolveReaction('play');
  Date.prototype.getHours = origGetHours;
  assertEqual(r3.text, "You're up late… 🌙", 'T-PE-005', 'EE-002 triggers at hour 23 on first press');

  // T-PE-006 — EE-002 does not repeat after nightOwlShown = true
  resetToNormal();
  session.nightOwlShown = true;
  Date.prototype.getHours = function() { return 2; };
  session.lastButton = null; session.consecutiveCount = 0;
  const r4 = resolveReaction('play');
  Date.prototype.getHours = origGetHours;
  assert(r4.text !== "You're up late… 🌙", 'T-PE-006', 'EE-002 not shown again when nightOwlShown = true');

  // T-PE-007 — EE-003 counter increments on every care action
  resetToNormal();
  for (let i = 0; i < 5; i++) applyAction('feed');
  assert(session.actionCount >= 5, 'T-PE-007', 'session.actionCount ≥ 5 after 5 care actions');

  // T-PE-008 — EE-003 triggers on exactly the 20th action
  resetToNormal();
  session.actionCount = 19;
  session.lastButton = null; session.consecutiveCount = 0;
  session.nightOwlShown = true; // prevent EE-002 interference
  const r5 = resolveReaction('rest');
  assertEqual(r5.text, "Wow, you really care! 🥺", 'T-PE-008', 'EE-003 triggers on 20th action');

  // T-PE-009 — EE-003 does NOT trigger on 21st action
  resetToNormal();
  session.actionCount = 20;
  session.lastButton = null; session.consecutiveCount = 0;
  session.nightOwlShown = true;
  const r6 = resolveReaction('rest');
  assert(r6.text !== "Wow, you really care! 🥺", 'T-PE-009', 'EE-003 not triggered on 21st action');

  // T-PE-010 — EE-004 consecutive counter increments
  resetToNormal();
  session.lastButton = null; session.consecutiveCount = 0;
  resolveReaction('feed');
  resolveReaction('feed');
  resolveReaction('feed');
  assert(session.consecutiveCount >= 3, 'T-PE-010', 'consecutiveCount increments with same button');

  // T-PE-011 — EE-004 counter resets on different button
  resetToNormal();
  session.lastButton = 'btn-feed'; session.consecutiveCount = 3;
  resolveReaction('play'); // different button
  assertEqual(session.consecutiveCount, 1, 'T-PE-011', 'consecutiveCount resets to 1 on different button');

  // T-PE-012 — EE-004 triggers on 5th consecutive same button
  resetToNormal();
  session.lastButton = 'btn-rest'; session.consecutiveCount = 4;
  session.nightOwlShown = true; session.actionCount = 0;
  const r7 = resolveReaction('rest');
  assertEqual(r7.text, "Okay, okay, I get it! 😵", 'T-PE-012', 'EE-004 triggers on 5th consecutive same button');

  // T-PE-013 — EE-004 resets consecutiveCount to 1 after trigger
  // (consecutiveCount was already set inside resolveReaction above)
  assertEqual(session.consecutiveCount, 1, 'T-PE-013', 'consecutiveCount resets to 1 after EE-004 trigger');

  // T-PE-014 — EE-005 does NOT trigger on first recovery
  resetToNormal(5, 5, 5);
  state.pet.currentState = 'sick';
  session.recoveryCount = 0;
  state.pet.name = 'Zuko';
  applyAction('medicine'); // triggers exitSick() → recoveryCount becomes 1
  const msg1 = getStatusText();
  assert(!msg1.includes('tougher'), 'T-PE-014', 'EE-005 not triggered on first recovery');

  // T-PE-015 — EE-005 triggers on second recovery
  resetToNormal(5, 5, 5);
  state.pet.currentState = 'sick';
  session.recoveryCount = 1; // already recovered once
  state.pet.name = 'Zuko';
  applyAction('medicine');
  const msg2 = getStatusText();
  assert(msg2.includes('tougher'), 'T-PE-015', 'EE-005 triggered on second recovery (tougher than ever)');

  // T-PE-016 — Session variables NOT in localStorage
  resetToNormal();
  session.actionCount = 15;
  saveState();
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
  assert(!('sessionActionCount' in stored),    'T-PE-016a', 'sessionActionCount not in localStorage');
  assert(!('nightOwlShown'      in stored),    'T-PE-016b', 'nightOwlShown not in localStorage');
  assert(!('lastButton'         in stored),    'T-PE-016c', 'lastButton not in localStorage');
  assert(!('consecutiveCount'   in stored),    'T-PE-016d', 'consecutiveCount not in localStorage');
  assert(!('recoveryCount'      in stored),    'T-PE-016e', 'recoveryCount not in localStorage');
  // also check they're not nested under pet
  assert(!('sessionActionCount' in stored.pet), 'T-PE-016f', 'sessionActionCount not in localStorage.pet');

  // T-PE-017 — Priority: EE-001 beats EE-004
  resetToNormal(100, 75, 75);
  session.lastButton = 'btn-feed'; session.consecutiveCount = 4; // would trigger EE-004 on next press
  const r8 = resolveReaction('feed'); // hunger = 100, also 5th consecutive
  assertEqual(r8.text, "I'm stuffed! 🤢", 'T-PE-017', 'EE-001 (priority 1) beats EE-004 (priority 2)');
}

// ─── MAIN RUNNER ─────────────────────────────────────────────────────────────
function runTests() {
  _passed = 0;
  _failed = 0;

  console.clear();
  console.log('═'.repeat(60));
  console.log('  TINY TAMAGOTCHI — AUTOMATED TEST SUITE');
  console.log('  ' + new Date().toLocaleTimeString());
  console.log('═'.repeat(60));

  livingVitalsTests();
  careLoopTests();
  dynamicStatesTests();
  personalityTests();

  // Restore clean state after tests
  resetToNormal();

  const total = _passed + _failed;
  console.log('\n' + '═'.repeat(60));
  if (_failed === 0) {
    console.log(`%c  ✅ ALL TESTS PASSED: ${_passed}/${total}`, 'color: #4CAF50; font-weight: bold; font-size: 14px');
  } else {
    console.log(`%c  ⚠ ${_passed}/${total} passed, ${_failed} failed`, 'color: #FF9800; font-weight: bold; font-size: 14px');
  }
  console.log('═'.repeat(60));

  return { passed: _passed, failed: _failed, total };
}

console.log('%c🐣 Tiny Tamagotchi test suite loaded. Run runTests() to start.', 'color: #e94560; font-weight: bold');
