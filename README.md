# Tiny Tamagotchi

A single-player, browser-based virtual pet built using Spec-Driven Development.

## Running the App

1. Clone this repository.
2. Open `src/index.html` in any modern browser (Chrome, Firefox, or Safari).
3. No installation, no build step, no server required.

## Running the Tests

1. Open `src/index.html` in a browser.
2. Open the browser console (F12 or Cmd+Option+J).
3. Type `runTests()` and press Enter.

Results are logged to the console with ✅/❌ indicators and a final summary count.

## Project Structure

```md
docs/
├── specs/
│   ├── mission.md          ← App purpose, audience, scope, and success criteria
│   ├── roadmap.md          ← Four-phase development plan
│   └── tech-stack.md       ← Technology decisions and rationale
├── living-vitals/
│   ├── plan.md             ← Tick engine design, decay algorithm, catch-up logic
│   ├── requirements.md     ← REQ-LV-001 through REQ-LV-015
│   └── validation.md       ← 13 automated tests + 5 manual user flow tests
├── care-loop/
│   ├── plan.md             ← Feed/Play/Rest action definitions and constraints
│   ├── requirements.md     ← REQ-CL-001 through REQ-CL-011
│   └── validation.md       ← 13 automated tests + 5 manual user flow tests
├── dynamic-states/
│   ├── plan.md             ← State machine: Normal, Sick, Evolved
│   ├── requirements.md     ← REQ-DS-001 through REQ-DS-017
│   └── validation.md       ← 16 automated tests + 5 manual user flow tests
└── personality/
    ├── plan.md             ← 5 Easter eggs with explicit trigger conditions
    ├── requirements.md     ← REQ-PE-001 through REQ-PE-011
    └── validation.md       ← 17 automated tests + 4 manual user flow tests

src/
├── index.html              ← Complete single-file application
└── tests.js                ← Automated test suite (run via runTests() in console)
```

## Spec-Driven Development Notes

All specification documents were written and internally reviewed for consistency before any implementation began. The implementation follows the spec; it does not extend or contradict it.

Every requirement in `requirements.md` files is referenced by at least one test in `validation.md`. The test suite validates 75%+ of explicitly stated requirements as automated smoke tests, with the remainder covered by documented manual user flow tests.
