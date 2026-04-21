# Dynamic States — Feature Plan

## Goal

Give the pet three distinct states — Normal, Sick, and Evolved — that change automatically based on objective stat thresholds. Each state is visually distinct. The user always knows what state their pet is in and why. Transitions happen without requiring a page refresh.

---

## States Overview

| State | Entry Condition | Exit Condition | Tick Rate | Visual |
|---|---|---|---|---|
| Normal | Default; or all stats > 0 after recovery | Any stat reaches 0 → Sick; or evolution threshold held → Evolved | 5000ms | Default pet appearance |
| Sick | Any single stat reaches exactly 0 | All stats ≥ 10 after Recovery Action | 3000ms | Pet appears distressed; red overlay or animation |
| Evolved | All stats ≥ 80 for ≥ 60 continuous seconds | Stats decay below 80 (the pet de-evolves) | 5000ms | Pet appears glowing or transformed; distinct animation |

---

## State Machine

```
                    [any stat == 0]
Normal ────────────────────────────────────► Sick
  ▲                                           │
  │                                           │ [all stats ≥ 10 after Recovery]
  │                                           │
  └───────────────────────────────────────────┘

                 [all stats ≥ 80 for ≥ 60s]
Normal ────────────────────────────────────► Evolved
  ▲                                           │
  │                                           │ [any stat < 80]
  └───────────────────────────────────────────┘
  
Note: Sick cannot transition directly to Evolved.
      Pet must return to Normal first.
      Evolved cannot transition to Sick directly either —
      if a stat hits 0 while Evolved, pet transitions to Sick.
```

---

## Normal State

**Entry**: On first load, or after recovery from Sick, or after de-evolution.

**Behaviour**: Standard tick rate (5000ms). All care actions enabled. No special visual treatment.

**No explicit timer or threshold check** — Normal is the default. The state evaluation function runs after every tick and every care action. If no Sick or Evolved conditions are met, state is Normal.

---

## Sick State

**Entry condition**: At the end of any tick, if `state.pet.hunger === 0 OR state.pet.happiness === 0 OR state.pet.energy === 0`.

**Entry actions**:
1. Set `state.pet.currentState = "sick"`.
2. Clear the current tick interval and restart it at 3000ms.
3. Disable Feed, Play, and Rest buttons.
4. Show Recovery Action button (see below).
5. Display a "sick" visual: red/distressed CSS class applied to the pet element (`data-state="sick"`).
6. Show a one-time alert/message: `"{petName} is sick! Use Medicine to recover."`

**Tick behaviour in Sick state**: Faster decay rates apply (see REQ-LV-006). Stats can continue falling toward 0 while sick, but are already floored — the pet does not die.

**Recovery path — Recovery Action**:
- A button labelled **"Give Medicine 💊"** (`id="btn-medicine"`) appears when pet is Sick.
- This button is the ONLY action available during Sick state.
- When pressed: Each stat increases by **+10** (capped at 100).
- The button can be pressed multiple times.
- After each press, state is re-evaluated: if all stats are ≥ 10, the pet transitions back to Normal.

**Exit condition**: After `btn-medicine` is pressed and the resulting stat values satisfy: `hunger ≥ 10 AND happiness ≥ 10 AND energy ≥ 10`.

**Exit actions**:
1. Set `state.pet.currentState = "normal"`.
2. Clear sick tick interval; restart at 5000ms.
3. Hide `btn-medicine`. Re-enable Feed, Play, Rest.
4. Remove `data-state="sick"`. Apply `data-state="normal"`.
5. Show message: `"{petName} is feeling better!"`.

---

## Evolved State

**Entry condition**: All three stats have been ≥ 80 simultaneously for a continuous duration of ≥ **60 seconds**.

**Tracking mechanism**:
- A variable `state.pet.evolutionTimer` holds a timestamp (set to `Date.now()` when all three stats first cross 80 simultaneously).
- After every tick, if all stats are still ≥ 80: check if `Date.now() - state.pet.evolutionTimer ≥ 60000`.
- If any stat falls below 80 before 60 seconds: reset `state.pet.evolutionTimer = null`.
- If the 60-second threshold is met: trigger evolution.

**Entry actions**:
1. Set `state.pet.currentState = "evolved"`.
2. Set `state.pet.evolutionTimer = null` (no longer needed).
3. Apply `data-state="evolved"` CSS class to pet element.
4. Show a one-time celebration message: `"✨ {petName} has evolved! ✨"`.
5. Trigger a CSS animation on the pet element (e.g. sparkle or glow, 3 seconds).

**Behaviour in Evolved state**: Tick rate remains 5000ms. All care actions remain enabled and unchanged. Stats continue to decay normally — the user must maintain care to stay Evolved.

**Exit condition**: Any stat falls below **80** during a tick.

**Exit actions**:
1. Set `state.pet.currentState = "normal"`.
2. Remove `data-state="evolved"`. Apply `data-state="normal"`.
3. Show message: `"{petName} returned to normal. Keep up the care!"`.
4. No tick rate change (both Normal and Evolved use 5000ms).

**Evolved → Sick edge case**: If a stat reaches 0 while in Evolved state, the pet transitions directly to Sick (not back to Normal first). The Sick state entry logic applies as normal.

---

## State Evaluation Function

A function `evaluateState()` is called:
- After every tick
- After every care action (including Medicine)

```
function evaluateState():
  if currentState != "sick":
    if hunger == 0 OR happiness == 0 OR energy == 0:
      enterSick()
      return
  
  if currentState == "sick":
    if hunger >= 10 AND happiness >= 10 AND energy >= 10:
      exitSick()
      return
  
  if currentState == "normal":
    if hunger >= 80 AND happiness >= 80 AND energy >= 80:
      if evolutionTimer == null:
        evolutionTimer = Date.now()
    else:
      evolutionTimer = null
    
    if evolutionTimer != null AND (Date.now() - evolutionTimer) >= 60000:
      enterEvolved()
      return
  
  if currentState == "evolved":
    if hunger < 80 OR happiness < 80 OR energy < 80:
      exitEvolved()
      return
    
    if hunger == 0 OR happiness == 0 OR energy == 0:
      enterSick()
      return
```

---

## Visual Specifications

| State | `data-state` value | CSS class applied | Visual behaviour |
|---|---|---|---|
| Normal | `"normal"` | `.pet-normal` | Default sprite/emoji; no special animation |
| Sick | `"sick"` | `.pet-sick` | Pet sprite dims (opacity: 0.6); red tint overlay; slow pulse animation |
| Evolved | `"evolved"` | `.pet-evolved` | Pet sprite brightens; golden/yellow glow; sparkle CSS animation loops |

All state-specific CSS is driven by the `data-state` attribute on the pet container element, not by JavaScript style manipulation. This makes the visual logic fully declarative and auditable.

---

## Dependencies

- **Depends on**: Living Vitals (stat values), Care Loop (action buttons to enable/disable)
- **Reads from**: All three stat values, `state.pet.evolutionTimer`
- **Writes to**: `state.pet.currentState`, `state.pet.evolutionTimer`, button `disabled` attributes, `data-state` attribute on pet element
