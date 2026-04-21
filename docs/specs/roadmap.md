# Roadmap

## Overview

Development proceeds in four sequential phases. Each phase produces a functional slice of the application. Later phases depend on the game engine established in Phase 1.

The primary submission artefact is the specification, not the implementation. All four phases must be specced before implementation begins. Implementation follows the spec; it does not drive it.

---

## Phase 1 — Living Vitals

**Goal**: A pet with three stats that decay automatically over time. No care actions yet. The tick engine is the foundation for all subsequent phases.

**Deliverables**:
- A pet that can be named on first load
- Three stat bars (Hunger, Happiness, Energy) that display correctly at initialisation
- A tick loop that decrements stats on a fixed interval
- Stats flooring at 0 and capping at 100
- localStorage persistence that survives page refresh

**Entry condition**: Empty project (single `index.html`)
**Exit condition**: Stats visibly decay in the browser without any user action; state is preserved across page reload

**Feature spec location**: `docs/living-vitals/`

---

## Phase 2 — Care Loop

**Goal**: The user can interact with the pet to replenish stats. Actions are constrained by the current pet state.

**Deliverables**:
- Feed button that increases Hunger
- Play button that increases Happiness
- Rest button that increases Energy
- Stat ceiling enforcement (no stat exceeds 100)
- Visual feedback on button press (within 200ms)
- Actions disabled or modified during Sick state (see Phase 3 dependency)

**Entry condition**: Phase 1 complete and passing validation
**Exit condition**: All three care actions correctly affect their target stat; localStorage updates after each action

**Feature spec location**: `docs/care-loop/`

**Phase 3 dependency note**: The `disabled` state of care buttons during Sick state is implemented in Phase 2 but depends on the state machine from Phase 3. Implementation order: build Phase 2 first with a placeholder state check (`if (state.pet.currentState === 'sick')`), then Phase 3 fills in the full state logic.

---

## Phase 3 — Dynamic States

**Goal**: The pet transitions between Normal, Sick, and Evolved states based on objective stat thresholds. Each state has distinct visuals.

**Deliverables**:
- State machine with three states: Normal, Sick, Evolved
- Automatic transition into Sick when any stat reaches 0
- Recovery path from Sick back to Normal
- Automatic transition into Evolved when all stats exceed evolution threshold for defined duration
- Distinct visual representation for each state (CSS-driven via `data-state` attribute)
- Evolution acknowledgement shown to user

**Entry condition**: Phase 1 and Phase 2 complete and passing validation
**Exit condition**: All three states are reachable and visually distinct; transitions are triggered by stat values, not manual input

**Feature spec location**: `docs/dynamic-states/`

---

## Phase 4 — Personality & Easter Eggs

**Goal**: The pet has a personality beyond its stat bars. Specific conditions trigger unique reactions that make the pet feel alive and distinct.

**Deliverables**:
- At least three Easter eggs with defined trigger conditions
- Each Easter egg produces a visible or audible reaction
- Easter eggs are documented in the spec with exact trigger conditions (not "random")
- No Easter egg requires features outside the defined scope (no mini-games, no social features)

**Entry condition**: Phases 1–3 complete and passing validation
**Exit condition**: All documented Easter eggs trigger correctly under their specified conditions

**Feature spec location**: `docs/personality/`

---

## Milestone Summary

| Milestone | Phase | Exit Condition |
|---|---|---|
| M1: Tick Engine | Phase 1 | Stats decay; persistence works |
| M2: Care Loop | Phase 2 | All three actions affect stats correctly |
| M3: State Machine | Phase 3 | All three states reachable and visually distinct |
| M4: Personality | Phase 4 | All Easter eggs trigger correctly |
| M5: Submission | — | All phases pass validation; video recorded; GitHub repo published |

---

## Implementation Order Note

All spec documents across all four phases should be written and internally reviewed for consistency **before** any implementation begins. This is the Spec-Driven Development discipline: the spec drives the code, not the other way around.

If a contradiction is found between phases during spec review, it is resolved in the spec before implementation begins. The spec is the source of truth.
