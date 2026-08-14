# Aequo — React project

## Full QA pass (this update)

A real, executable test pass — see `QA_MVP_Status_Report.md` for the
complete report. Short version: the actual reducer and every AI/wearable/
booking/nutrition/matching module were extracted and run directly in
Node (they're plain JS, no JSX) against 293 automated checks covering
every area requested — registration, login/logout, all 27 wearable
combinations, all 7 AI Coach questions, Connect matching, the public/
private profile split, Community/Events, Discover/Partners, the full
booking flow, Nutrition across every meal-type/diet combination,
Membership, Privacy, and navigation.

**One real bug found and fixed:** asking "What should I do today?" in
the AI Coach silently returned no suggestion cards, unlike every other
question — `getPrimaryRecommendation()` didn't set the `options` field
the chat reads. Fixed in `src/lib/ai/recommendations.js`. Re-ran the full
suite after the fix: 0 failures.

Also cross-checked statically: every dispatched action has exactly one
matching reducer case and vice versa (zero orphans either direction),
every `.find()` call that could return `undefined` is guarded, every
icon name used resolves to a real icon, no missing `key` props, and no
leftover `console.log`/`debugger`/`TODO` statements anywhere.

See `QA_MVP_Status_Report.md` for the full status of every feature
(FERTIG / BRAUCHT VERBESSERUNG / NOCH NICHT IMPLEMENTIERT) and the
complete list of what's simulated today and what it needs later.

## Setup

```bash
npm install
npm run dev
```

## Verification note

Same limitation as every previous pass: no package-registry access in
this environment, so this could not be run in an actual browser. What
changed this time: the reducer and all business-logic modules are plain
JavaScript with no JSX, so I could actually *execute* them in Node rather
than only statically read them — 293 real checks, not visual inspection.
What this still doesn't catch: real React rendering, real browser
console warnings, and anything needing a backend that doesn't exist yet
(see the simulated-features list in the QA report). Please run
`npm install && npm run dev` and click through the app once, particularly
the AI Coach's "What should I do today?" question — that's the one that
was actually broken and is now fixed, worth confirming firsthand.
