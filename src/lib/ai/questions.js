import {
  getPrimaryRecommendation,
  getTrainingDecision,
  getTrainingRecommendation,
  getRecoveryRecommendation,
  getNutritionRecommendation,
  getCommunityRecommendation,
  getSocialRecommendation,
} from "./recommendations.js";

/**
 * The set of questions the coach can answer directly, shown as tappable
 * chips. This is a stand-in for free-text understanding — see engine.js
 * for how this maps onto a real model later. Each question routes to one
 * of the domain recommendation functions and always gets back the same
 * { headline, why, options } shape.
 */
export const QUICK_QUESTIONS = [
  { key: "today", label: "What should I do today?" },
  { key: "eat", label: "What should I eat today?" },
  { key: "trainYesNo", label: "Should I train today?" },
  { key: "whereTrain", label: "Where should I train?" },
  { key: "whereRecover", label: "Where should I recover?" },
  { key: "weekend", label: "What can I do this weekend?" },
  { key: "connect", label: "Who could I connect with?" },
];

export function answerQuestion(key, context) {
  switch (key) {
    case "today":
      return getPrimaryRecommendation(context);
    case "eat":
      return getNutritionRecommendation(context);
    case "trainYesNo":
      return getTrainingDecision(context);
    case "whereTrain":
      return getTrainingRecommendation(context);
    case "whereRecover":
      return getRecoveryRecommendation(context);
    case "weekend":
      return getCommunityRecommendation(context, { weekend: true });
    case "connect":
      return getSocialRecommendation(context);
    default:
      return getPrimaryRecommendation(context);
  }
}
