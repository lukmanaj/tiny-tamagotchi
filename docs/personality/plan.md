# Personality & Easter Eggs — Feature Plan

## Goal

Give the pet a character beyond its stat bars. Specific, deterministic conditions trigger unique reactions that make the pet feel like a distinct entity rather than a number dashboard. Every Easter egg has an explicit, non-random trigger condition so it can be specced, tested, and reproduced.

---

## Design Principles

1. **Deterministic, not random**: Every Easter egg triggers based on an observable condition (a stat threshold, an action count, a time of day, a specific sequence of actions). None rely on `Math.random()`. This makes them testable and documentable.
2. **Non-intrusive**: Easter eggs produce a reaction (a text bubble, a brief animation) but do not modify stat values, change state, or block user interaction.
3. **Discoverable**: Easter eggs are subtly hinted at but not spoiled. A player who cares attentively will encounter them naturally.
4. **Scoped**: No Easter egg requires features outside the mission's scope (no mini-games, no audio, no social features).

---

## Easter Egg Catalogue

### EE-001 — "The Overfeeder"

**Trigger**: User clicks Feed when Hunger is already at 100 (the stat is already capped).
**Reaction**: Reaction text displays `"I'm stuffed! 🤢"` instead of the usual `"Yum!"`.
**Duration**: Reaction text fades after 2000ms (slightly longer than normal to emphasise the rebuke).
**Note**: This Easter egg teaches the user that over-feeding doesn't help and adds personality without punishing them (no stat change).

---

### EE-002 — "The Night Owl"

**Trigger**: The user interacts with the app (any button press) between **23:00 and 04:59** local time, as determined by `new Date().getHours()`.
**Reaction**: Reaction text displays `"You're up late… 🌙"` after any care action during this window, in place of the normal reaction text.
**Frequency cap**: This message shows at most **once per session** (tracked via `state.pet.nightOwlShown` boolean). After the first display, normal reaction text resumes.
**Note**: This gives the pet a sense of shared time with the user.

---

### EE-003 — "The Marathon Caretaker"

**Trigger**: The user has pressed any care button **20 or more times** in the current session (tracked via `state.pet.sessionActionCount`, which resets to 0 on each page load).
**Reaction**: On the 20th press, before the normal reaction text, the pet displays: `"Wow, you really care! 🥺"`. The reaction text then transitions to the normal action text after 1500ms.
**Frequency**: Triggers exactly once per session (on the 20th action only, not the 21st or beyond).
**Note**: Rewards dedicated players without breaking the care loop.

---

### EE-004 — "The Hypnotist"

**Trigger**: User clicks the same care button **5 consecutive times** without pressing any other button (tracked via `state.pet.lastButton` and `state.pet.consecutiveCount`).
**Reaction**: On the 5th consecutive press, reaction text displays: `"Okay, okay, I get it! 😵"`. Consecutive count resets to 1 after this trigger.
**Note**: Encourages variety in caregiving and adds comic personality.

---

### EE-005 — "The Stoic"

**Trigger**: Pet recovers from Sick state for the **second time or more** in a single session (tracked via `state.pet.recoveryCount`, which increments each time the pet exits Sick state).
**Reaction**: On the second and subsequent recoveries, the recovery message changes from `"{petName} is feeling better!"` to `"{petName} is tougher than ever. 💪"`.
**Note**: Acknowledges repeated struggle with a touch of hard-earned pride.

---

## Session State Variables

The following variables are added to `state.pet` to support Easter eggs:

| Variable | Type | Default | Purpose |
|---|---|---|---|
| `sessionActionCount` | Number | 0 | Total care button presses this session (EE-003) |
| `nightOwlShown` | Boolean | false | Whether night owl message has shown this session (EE-002) |
| `lastButton` | String\|null | null | ID of last pressed care button (EE-004) |
| `consecutiveCount` | Number | 0 | Consecutive presses of the same button (EE-004) |
| `recoveryCount` | Number | 0 | Times pet has recovered from Sick this session (EE-005) |

**Session scope**: These variables are NOT persisted to localStorage. They reset to their default values on every page load. This is intentional — Easter eggs are session-scoped surprises, not permanent achievements.

---

## Reaction Text Priority

When multiple Easter egg conditions are met simultaneously, priority is applied in this order (highest to lowest):

1. EE-001 (Overfeeder) — specific to the Feed action at full hunger
2. EE-004 (Hypnotist) — triggers on the 5th consecutive same button
3. EE-002 (Night Owl) — time-based, shown once per session
4. EE-003 (Marathon Caretaker) — count-based, shown once per session
5. Normal reaction text ("Yum!", "Wheee!", "Zzz…")

The first matching condition in priority order is applied. Only one reaction text is shown per action.

---

## Implementation Notes

- All Easter egg checks occur inside the care action handler, before the reaction text is committed to the DOM.
- No Easter egg modifies stat values.
- No Easter egg is triggered by the tick loop — only by user button presses.
- EE-005 is triggered inside `exitSick()`, not inside a care action handler.
- `consecutiveCount` (EE-004) resets to 1 (not 0) after triggering, so the user can trigger it again with 4 more consecutive presses.

---

## Dependencies

- **Depends on**: Living Vitals (stat values for EE-001), Care Loop (action buttons and reaction text system), Dynamic States (Sick recovery for EE-005)
- **Reads from**: `state.pet.hunger` (EE-001), `new Date().getHours()` (EE-002), session state variables (EE-003, EE-004, EE-005)
- **Writes to**: Session state variables only; no core stat values
