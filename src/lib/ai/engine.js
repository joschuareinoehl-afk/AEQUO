import { answerQuestion } from "./questions.js";
import { guardResponse } from "./guardrails.js";

/**
 * This is the one seam between the app and "the AI." Every screen that
 * wants a recommendation calls `askAI(questionKey, context)` and reads
 * back the same shape — { headline, why, options } — regardless of
 * whether the answer came from local logic or a real model.
 *
 * Today, `answerQuestion` is fast, deterministic, and runs entirely in
 * the browser: a rule-based simulation built from the exact same
 * structured context (see context.js) a real model would receive as its
 * prompt. Nothing about the UI depends on that being true, though — it
 * only depends on this function's shape.
 *
 * Swapping in a real AI API later means replacing the body of `askAI`
 * with something like:
 *
 *   export async function askAI(questionKey, context) {
 *     const res = await fetch("/api/coach", {
 *       method: "POST",
 *       headers: { "Content-Type": "application/json" },
 *       body: JSON.stringify({ questionKey, context }),
 *     });
 *     if (!res.ok) throw new Error("AI request failed");
 *     const data = await res.json();
 *     return { ...data, why: guardResponse(data.why) };
 *   }
 *
 * — an async function with a network call and error handling, but the
 * same signature and the same return shape. No component would need to
 * change; only this file would.
 */
export function askAI(questionKey, context) {
  const result = answerQuestion(questionKey, context);
  return { ...result, why: guardResponse(result.why) };
}
