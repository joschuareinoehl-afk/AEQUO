// Public surface of the AI module. Every component imports from here,
// never from the individual files — keeps the internal split (context /
// reasoning / recommendations / questions / engine / guardrails) free to
// change without touching component code.

export { buildUserContext } from "./context.js";
export { askAI } from "./engine.js";
export { QUICK_QUESTIONS } from "./questions.js";
export { getTodayPlan, getCommunityHighlight, getPartnerHighlight } from "./recommendations.js";
export { SAFETY_NOTE } from "./guardrails.js";
export { explainMatch } from "./matching.js";
export { getMealRecommendation, getTodaysNutritionOverview, getMealTypeForTime } from "./nutrition.js";
