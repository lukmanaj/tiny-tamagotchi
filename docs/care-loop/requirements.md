# Care Loop — Requirements

## REQ-CL-001: Three Care Buttons Always Rendered

The DOM MUST always contain three button elements with the following IDs:
- `id="btn-feed"` — labelled "Feed 🍖"
- `id="btn-play"` — labelled "Play 🎾"
- `id="btn-rest"` — labelled "Rest 💤"

These buttons MUST be visible at all times regardless of pet state. (Their `disabled` attribute changes; they are never removed from the DOM.)

---

## REQ-CL-002: Feed Action

When `btn-feed` is clicked and `state.pet.currentState !== "sick"`:

1. `state.pet.hunger` MUST increase by exactly **+20**.
2. The resulting value MUST be capped at **100** (`Math.min(100, value)`).
3. The reaction text "Yum!" MUST appear within **200ms** of the click.
4. The full state MUST be written to localStorage.
5. The Hunger stat bar MUST re-render within **200ms** of the click.

---

## REQ-CL-003: Play Action

When `btn-play` is clicked and `state.pet.currentState !== "sick"`:

1. `state.pet.happiness` MUST increase by exactly **+15**.
2. The resulting value MUST be capped at **100**.
3. The reaction text "Wheee!" MUST appear within **200ms** of the click.
4. The full state MUST be written to localStorage.
5. The Happiness stat bar MUST re-render within **200ms** of the click.

---

## REQ-CL-004: Rest Action

When `btn-rest` is clicked and `state.pet.currentState !== "sick"`:

1. `state.pet.energy` MUST increase by exactly **+25**.
2. The resulting value MUST be capped at **100**.
3. The reaction text "Zzz…" MUST appear within **200ms** of the click.
4. The full state MUST be written to localStorage.
5. The Energy stat bar MUST re-render within **200ms** of the click.

---

## REQ-CL-005: Sick State Disables Care Actions

When `state.pet.currentState === "sick"`:

1. `btn-feed`, `btn-play`, and `btn-rest` MUST have their `disabled` attribute set.
2. Clicking a disabled button MUST have no effect on any stat value.
3. No reaction text MUST appear when a disabled button is clicked.
4. The buttons MUST appear visually distinct from enabled buttons (e.g. reduced opacity: `opacity: 0.4`, `cursor: not-allowed`).

---

## REQ-CL-006: Evolved State Does Not Disable Care Actions

When `state.pet.currentState === "evolved"`:

1. All three care buttons MUST remain enabled.
2. All stat modification amounts remain the same as Normal state (+20, +15, +25).
3. Reaction texts are the same as Normal state.

---

## REQ-CL-007: Stat Ceiling — No Overflow

No care action MAY result in a stat value greater than **100**.

If `state.pet.hunger` is `95` and Feed (+20) is applied, the resulting value MUST be `100`, not `115`.

---

## REQ-CL-008: Reaction Text Timeout

The reaction text element (`id="reaction"`) MUST:

1. Display the reaction string immediately on action (within 200ms of click).
2. Begin fading out after **1500ms** using a CSS `opacity` transition (duration: 500ms).
3. If a new action fires before the fade completes, the new reaction text MUST replace the current text immediately and the 1500ms timer MUST restart.

---

## REQ-CL-009: localStorage Write on Every Action

After every care button press (whether or not a stat value changed due to the ceiling), the full state MUST be serialised and written to `localStorage` under `"tamagotchi_state"`.

---

## REQ-CL-010: No Effect on Wrong Stat

Each care action MUST affect exactly one stat:
- Feed affects ONLY Hunger.
- Play affects ONLY Happiness.
- Rest affects ONLY Energy.

No care action MAY modify any other stat value as a side effect.

---

## REQ-CL-011: Re-render Does Not Interrupt Tick

Calling a care action MUST NOT reset, clear, or restart the tick interval. The tick loop continues independently of user actions. The re-render triggered by a care action is additive to the tick loop's rendering.
