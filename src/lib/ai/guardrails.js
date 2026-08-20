/**
 * Safety boundaries for the AI coach.
 *
 * The coach gives lifestyle suggestions — training, recovery, nutrition,
 * nature, community, and partner recommendations. It must never:
 *   - give a medical diagnosis
 *   - prescribe or recommend a medical treatment
 *   - make unsubstantiated health claims
 *
 * Two things enforce this today:
 *
 * 1. Every piece of copy this module produces (see recommendations.js) is
 *    written to stay in lifestyle-coaching language — "a lighter day
 *    suits you" rather than anything diagnostic. There's no user-supplied
 *    or model-generated free text yet, so there's nothing to scan today.
 *
 * 2. `guardResponse` below is the seam every response — real or
 *    simulated — flows through before reaching the screen. Right now it's
 *    a pass-through, but it's where a real content check belongs once
 *    responses stop being our own authored copy: a real LLM call in
 *    engine.js would pipe its output through this same function before
 *    the UI ever sees it.
 */

export const SAFETY_NOTE =
  "Aequo gives lifestyle suggestions, not medical advice. For anything health-related, check with a qualified professional.";

export function guardResponse(text) {
  return text;
}
