# Tech Stack

## Decision Summary

Tiny Tamagotchi is implemented as a **single-file vanilla web application** (`index.html`). This document records every technology decision, the rationale behind it, and the constraints it imposes on implementation.

---

## Primary Stack

| Layer | Choice | Rationale |
|---|---|---|
| Markup | HTML5 | Native, no dependencies |
| Styling | Plain CSS (embedded `<style>`) | Sufficient for this scope; no preprocessor needed |
| Logic | Vanilla JavaScript ES2020 (embedded `<script>`) | No framework overhead; full browser support |
| Persistence | `localStorage` | No backend required; survives page refresh; adequate for one-user, one-pet scope |
| Packaging | Single `.html` file | Zero build step; open the file in any browser and it works |

---

## Rejected Alternatives

| Alternative | Why Rejected |
|---|---|
| React / Vue / Svelte | Requires a build step (npm, bundler). Violates the constraint of a self-contained file. Adds no value at this scope. |
| IndexedDB | More powerful than needed; localStorage is sufficient for a single pet's stat object |
| SQLite (WebAssembly) | Far exceeds scope; no relational data needed |
| CSS frameworks (Tailwind, Bootstrap) | Require CDN links, creating an external dependency. App must work offline. |
| TypeScript | Requires compilation; single-file constraint makes this impractical |
| Web Workers | Tick interval logic is lightweight enough for the main thread |

---

## File Structure

The entire application lives in one file:

```
index.html          ← markup + embedded CSS + embedded JS + all game logic
tests.js            ← automated test suite (separate file, run in browser console)
README.md           ← instructions for running the app and the test suite
```

The `tests.js` file is intentionally separate so the test suite can be evaluated independently without modifying the application file.

---

## State Architecture

All application state is held in a single JavaScript object in memory:

```javascript
const state = {
  pet: {
    name: String,          // set once on first load
    hunger: Number,        // 0–100
    happiness: Number,     // 0–100
    energy: Number,        // 0–100
    currentState: String,  // "normal" | "sick" | "evolved"
    evolvedAt: Number|null // timestamp when evolution was achieved
  },
  tick: {
    intervalId: Number,    // return value of setInterval
    lastTick: Number       // timestamp of last tick (for recovery on tab restore)
  }
}
```

This entire object is serialised to JSON and written to `localStorage` under the key `"tamagotchi_state"` after every tick and after every care action.

---

## Persistence Contract

- **Key**: `"tamagotchi_state"` in `localStorage`
- **Format**: JSON-serialised state object (see State Architecture above)
- **Write triggers**: after every tick, after every care action, on name assignment
- **Read trigger**: once, on page load, before the tick interval starts
- **Fallback**: if `localStorage` is unavailable or the key is missing, the app initialises with default values (see REQ-LV-001 in `living-vitals/requirements.md`)
- **Schema migration**: not required (single version; no versioning scheme needed at this scope)

---

## Timing

- `setInterval` is used for the tick loop
- Tick interval values are defined per-state in `living-vitals/plan.md`
- On tab restore (page visibility change to visible after being hidden), the app recalculates missed ticks based on `state.tick.lastTick` and applies them in bulk before resuming the interval. This prevents tick debt from accumulating invisibly.

---

## Rendering

- DOM is updated directly via `getElementById` and `textContent`/`style` assignments
- No virtual DOM, no reactive bindings
- All stat bars are `<div>` elements with a `width` style property set as a percentage
- State transitions update a `data-state` attribute on the root element, which CSS uses to swap pet imagery/colours

---

## Testing

- Tests live in `tests.js` and are run by opening the browser console and calling `runTests()`
- Tests interact with the same `state` object used by the app (no mocking layer)
- Two test levels are used: automated assertion tests (smoke) and documented manual user flow tests
- See `*/validation.md` files for full test specifications per feature

---

## Browser APIs Used

| API | Purpose |
|---|---|
| `localStorage` | State persistence |
| `setInterval` / `clearInterval` | Tick loop |
| `Date.now()` | Tick timestamp tracking |
| `document.addEventListener('visibilitychange')` | Catch-up ticks on tab restore |
| `JSON.stringify` / `JSON.parse` | State serialisation |

No experimental APIs. No permissions required. No service workers.
