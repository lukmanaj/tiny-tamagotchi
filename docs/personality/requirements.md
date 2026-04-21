# Personality & Easter Eggs — Requirements

## REQ-PE-001: Session State Variables Initialised on Load

On every page load (not restored from localStorage), the following variables MUST be initialised on the state object:

| Variable | Initial Value |
|---|---|
| `state.pet.sessionActionCount` | `0` |
| `state.pet.nightOwlShown` | `false` |
| `state.pet.lastButton` | `null` |
| `state.pet.consecutiveCount` | `0` |
| `state.pet.recoveryCount` | `0` |

These variables MUST NOT be written to or restored from localStorage.

---

## REQ-PE-002: EE-001 — Overfeeder Trigger Condition

When `btn-feed` is clicked AND `state.pet.hunger === 100`:
- The reaction text MUST be `"I'm stuffed! 🤢"`.
- The normal Feed reaction text (`"Yum!"`) MUST NOT appear.
- The reaction text timeout MUST be **2000ms** (not the standard 1500ms).
- No stat value MUST change (Hunger remains at 100).

---

## REQ-PE-003: EE-002 — Night Owl Trigger Condition

When any care button (Feed, Play, or Rest) is pressed AND `new Date().getHours()` returns a value in `[23, 0, 1, 2, 3, 4]` AND `state.pet.nightOwlShown === false`:
- The reaction text MUST be `"You're up late… 🌙"`.
- `state.pet.nightOwlShown` MUST be set to `true`.
- This message shows at most once per session; subsequent button presses during the night window show normal reaction text.

---

## REQ-PE-004: EE-003 — Marathon Caretaker Trigger Condition

`state.pet.sessionActionCount` MUST increment by 1 on every care button press (Feed, Play, Rest) regardless of whether the stat changed (e.g. at ceiling).

When `state.pet.sessionActionCount` reaches exactly **20**:
- The reaction text MUST be `"Wow, you really care! 🥺"`.
- This reaction text MUST display for 1500ms, then transition to the normal reaction text for that action (e.g. if Feed was the 20th press, "Yum!" appears after the special message fades).
- This trigger fires exactly once per session (on the 20th action). The 21st and subsequent actions produce normal reaction text.

---

## REQ-PE-005: EE-004 — Hypnotist Trigger Condition

`state.pet.lastButton` MUST be updated to the ID of the most recently pressed care button after every care action.
`state.pet.consecutiveCount` MUST increment by 1 when the same button is pressed consecutively; reset to 1 when a different button is pressed.

When `state.pet.consecutiveCount` reaches exactly **5**:
- The reaction text MUST be `"Okay, okay, I get it! 😵"`.
- `state.pet.consecutiveCount` MUST reset to **1** after triggering (not 0, so the 4 subsequent same-button presses can trigger it again).

---

## REQ-PE-006: EE-005 — Stoic Trigger Condition

`state.pet.recoveryCount` MUST increment by 1 each time the pet exits Sick state (i.e., inside `exitSick()`).

When `state.pet.recoveryCount >= 2` at the time of recovery:
- The recovery message MUST be `"{petName} is tougher than ever. 💪"`.
- This replaces (not appends to) the standard recovery message `"{petName} is feeling better!"`.

---

## REQ-PE-007: Easter Egg Priority Order

When multiple Easter egg conditions are satisfied simultaneously by the same button press, only the highest-priority condition's reaction text is displayed. Priority order (1 = highest):

1. EE-001 (Overfeeder)
2. EE-004 (Hypnotist) — checked after EE-001
3. EE-002 (Night Owl) — checked after EE-004
4. EE-003 (Marathon Caretaker) — checked after EE-002
5. Normal reaction text

No two Easter egg reaction texts MAY appear simultaneously or in sequence for a single button press.

---

## REQ-PE-008: Easter Eggs Do Not Modify Stats

No Easter egg reaction MAY modify any stat value (`hunger`, `happiness`, `energy`).

Easter eggs are purely presentational. Stat changes are governed exclusively by care action requirements (REQ-CL-002 through REQ-CL-004) and the dynamic states requirements.

---

## REQ-PE-009: Easter Eggs Not Triggered by Tick

No Easter egg MAY be triggered by the tick loop. Easter eggs are triggered exclusively by user button presses.

---

## REQ-PE-010: Session Variables Not Persisted

`sessionActionCount`, `nightOwlShown`, `lastButton`, `consecutiveCount`, and `recoveryCount` MUST NOT appear in the JSON written to `localStorage`. They are session-scoped and reset on every page load (REQ-PE-001).

---

## REQ-PE-011: EE-003 Sequential Display

When EE-003 triggers on the 20th action:
1. The special message (`"Wow, you really care! 🥺"`) MUST display first.
2. After 1500ms, the normal reaction text for that action MUST appear.
3. The normal reaction text then fades out after its standard 1500ms timer (from when it appears, not from the initial button press).

This is the only Easter egg that displays two sequential messages.
