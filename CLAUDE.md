# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install
npm run dev      # Vite dev server
npm run build    # production build to dist/
npm run preview  # serve the built dist/
```

There is **no test runner, linter, or formatter configured** — no `test` script, no test
files, no ESLint/Prettier config (the `eslint-disable-next-line` comments in the source are
vestigial). The QA pass described in the README was done by executing the `src/lib/**` and
`src/state/store.jsx` modules directly in Node. That works because everything under
`src/lib/` and `src/data/` is plain ESM JavaScript with no JSX and no React import, and
`package.json` sets `"type": "module"`, so any of it can be exercised without a build step:

```bash
node --input-type=module -e 'import("./src/lib/ai/index.js").then(m => console.log(m.QUICK_QUESTIONS))'
```

`src/state/store.jsx` is `.jsx` and does import React, so it cannot be run in Node as-is —
the QA pass extracted its `reducer`/`initialState` to do that.

Deployment is Netlify (`netlify.toml`): `npm run build` → publish `dist/`, with an SPA
fallback redirect already in place even though there is no client-side router yet.

## Duplicate files at the repo root

`App.jsx`, `main.jsx`, and `styles.css` exist **both at the repo root and in `src/`, and the
copies are byte-identical**. `index.html` loads `/src/main.jsx`, so only the `src/` copies are
live. Edit `src/`. The root copies are dead weight from an earlier upload; if you touch one,
either update the twin or delete the root copy — do not let them silently diverge.

## Architecture

Single-page, client-only React 18 app (Vite, no router, no backend). It is a phone-shaped
prototype for "Aequo", an AI lifestyle coach: onboarding → home/discover/connect/community/
profile tabs, plus an AI coach sheet, wearable data, bookings, nutrition, and membership.

### State: one reducer, one flat object

`src/state/store.jsx` holds the entire app state in a single `useReducer` with a deliberately
flat shape (ported 1:1 from an earlier vanilla-JS prototype's global `state` object — keep it
that way; do not split it into per-feature hooks). Two contexts are exposed: `useAppState()`
and `useAppDispatch()`. Every interaction in the app is a `dispatch({ type, key?, group?, id?,
value? })` — there is no local component state for anything that outlives a render, and no
props drilling of state.

Two `useEffect`s in `AppStateProvider` are the persistence layer: one restores a session on
mount, one re-saves the private profile to localStorage whenever profile-relevant state
changes (this is what stands in for a real "update profile" endpoint).

### Navigation: `tab` + `screenStack`

`App.jsx`'s `MainScreen` is the router. Sub-screens pushed onto `state.screenStack`
(`"nutrition" | "membership" | "member" | "partner"`) always win over the bottom-nav
`state.tab`. `set-tab` clears the stack. There is no URL routing at all.

### The "seam" pattern — the most important convention here

Every place a real backend/API will eventually plug in is isolated behind one synchronous
function whose *return shape* is already what the real async version would return. Components
depend only on the shape, never on the fact that it's simulated:

| Seam | File | Today | Later |
|---|---|---|---|
| `askAI(questionKey, context)` | `lib/ai/engine.js` | rule-based local logic | one `fetch` to a model endpoint |
| `getReading(wearableState)` | `lib/wearable/index.js` | `simulateReading()` | WHOOP / HealthKit / Garmin |
| `createBooking({...})` | `lib/booking/index.js` | returns a local record | POST + Stripe PaymentIntent |
| `selectTier(tierKey)` | `lib/billing/index.js` | identity function | Stripe Checkout session |
| `register/login/logout/restoreSession` | `lib/auth/index.js` | localStorage | real auth backend |
| `guardResponse(text)` | `lib/ai/guardrails.js` | pass-through | content check on model output |

Each of these files carries a long comment sketching the real implementation. When adding a
feature that will eventually need a server, follow the same pattern rather than calling a
simulation directly from a component.

### AI module

`src/lib/ai/index.js` is a barrel and **the only file components may import AI code from** —
never reach into `context.js`/`reasoning.js`/`recommendations.js`/`questions.js` directly.

Data flow: `buildUserContext(state)` (`context.js`) is the single boundary that turns app
state into "what the AI knows about you" — it is the function whose output becomes a real
model's prompt body later, so anything the coach should reason over must be added there.
`askAI` → `answerQuestion` (`questions.js`, a switch over `QUICK_QUESTIONS` keys) → a domain
function in `recommendations.js` → `guardResponse`. Every answer returns the same
`{ headline, why, options }` shape; `options` drives the suggestion cards in the chat, so a
recommendation function that forgets to set it silently renders nothing (that was a real bug).
`reasoning.js` produces the numeric "why" sentence and is kept separate from
`recommendations.js` on purpose.

`guardrails.js` also states the product constraint: the coach gives lifestyle suggestions,
never diagnoses, prescriptions, or health claims. All authored copy must stay in that register.

### Wearable data is derived, not stored

`state.wearable` holds only three toggles (`sleep`, `recovery`, `stress`). Heart rate, resting
HR, HRV, steps, and training load are computed from those by `simulateReading()`
(`lib/wearable/simulate.js`) against `PRESETS` in `data/mockData.js`. Never add a derived
biometric to app state — derive it, so every number on screen moves together when a preset
changes.

### Privacy boundary

`src/lib/user/model.js` is the only place that decides what is public. `buildPrivateProfile`
builds the full record; `toPublicProfile` produces the subset another member may see. Screens
rendering another member (or the "what others see" preview on Profile) must be handed
`toPublicProfile` output, never the private object. Email, goals, exact location, privacy
settings, and membership tier never cross that line.

### Connect match scores are computed

`lib/ai/matching.js` scores each member live from the signed-in user's own interests/sports/
connect preferences. Do not reintroduce hard-coded `match:` numbers on member records — the
score and its plain-language reason both have to trace back to concrete shared signals.

### Data and styling

`src/data/mockData.js` is the single source for all fictional content and every onboarding
option list (`SPORTS`, `INTERESTS`, `GOALS`, `PARTNERS`, `MEMBERS`, `EVENTS`, `RECIPES`,
`MEMBERSHIP_TIERS`, `PRESETS`, …).

`src/styles.css` is one global stylesheet (356 dense lines) — no CSS modules, no Tailwind, no
inline design values. It defines the design tokens (`--ink`, `--gold`, `--sage`, `--r-*`,
`--shadow-*`, `--ease`) and every class the components use (`.screen`, `.scroll`, `.btn`,
`.btn-gold`, `.card`, `.chip`, `.topbar`, `.state-block`, …). New UI should reuse existing
classes and tokens; add to `styles.css` rather than styling inline.

Shared UI lives in `src/components/ui/` — notably `TopBar` (every screen's header; `back`
variant dispatches `"back"`), `Icon` (a `PATHS` map of hand-authored SVG strings rendered via
`dangerouslySetInnerHTML`; add new icons there, and only trusted literals), plus `Ring`,
`Skeleton`, `TagRow`, `EmptyState`, `LoginSheet`.

Sheets/overlays (`AICoach`, `WearableSheet`, `BookingSheet`) live in `components/layout/` and
are rendered conditionally from `Shell` in `App.jsx` off a state flag.

## Notes

- Auth is a localStorage simulation with **no passwords and no hashing** (`lib/auth/storage.js`
  says so explicitly). It exists to demo register/login/logout end-to-end, not to be secure.
- No payment is collected anywhere; prices shown in Discover and Membership are informational.
- The README references `QA_MVP_Status_Report.md`, which is not in the repo.
- The loading skeleton on Home is a fixed 420ms `setTimeout` — a placeholder for a future real
  fetch, not a real async state.
