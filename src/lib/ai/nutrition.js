import { RECIPES } from "../../data/mockData.js";
import { describeReadiness } from "./reasoning.js";

/**
 * Meal selection logic for the Nutrition screen. Depends on exactly the
 * five signals requested: training (via recovery/training load as a
 * proxy for "did today ask a lot of the body"), recovery, goals, time of
 * day, and personal dietary preference (set in Profile).
 *
 * This stays deliberately in lifestyle-suggestion language throughout —
 * "tends to support," "fits well after training" — never a medical claim,
 * and never a diagnosis of a nutrient deficiency. See guardrails.js.
 */

export function getMealTypeForTime(date = new Date()) {
  const h = date.getHours();
  if (h < 11) return "breakfast";
  if (h < 16) return "lunch";
  if (h < 21) return "dinner";
  return "snack";
}

function matchesDiet(recipe, preference) {
  if (!preference || preference === "none") return true;
  if (preference === "highProtein") return true; // filtered by sort, not exclusion
  return recipe.diet.includes(preference);
}

export function getMealRecommendation(context, { mealType, dietaryPreference = "none" } = {}) {
  const targetMealType = mealType || getMealTypeForTime();
  const wantsLight = context.recovery.score < 50;
  const justTrained = context.recovery.score >= 70 || context.trainingLoad === "High";

  let pool = RECIPES.filter((r) => r.mealType === targetMealType && matchesDiet(r, dietaryPreference));
  if (pool.length === 0) pool = RECIPES.filter((r) => r.mealType === targetMealType); // diet filter emptied it — fall back rather than show nothing

  const scored = pool.map((r) => {
    let score = 0;
    if (wantsLight && r.tags.includes("light")) score += 3;
    if (justTrained && r.tags.includes("post-workout")) score += 3;
    if (context.goals.includes("Recovery") && r.tags.includes("recovery")) score += 2;
    if (context.goals.includes("Nutrition") && r.protein >= 30) score += 1;
    if (dietaryPreference === "highProtein") score += r.protein / 10;
    return { recipe: r, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const recipe = scored[0]?.recipe || pool[0];

  const headline = wantsLight
    ? "Something light and easy to digest fits today."
    : justTrained
    ? "A protein and carbohydrate-forward meal fits well after training."
    : "Here's a balanced option for right now.";

  const reasonDetail = wantsLight
    ? "Lighter meals tend to sit better on lower-recovery days."
    : justTrained
    ? "Replenishing protein and carbohydrates after training tends to support how you feel later today."
    : "This fits your usual rhythm for this time of day.";

  return {
    recipe,
    mealType: targetMealType,
    headline,
    why: `${describeReadiness(context)} ${reasonDetail}`,
  };
}

/** One suggestion per meal slot, for the "Today's Nutrition" overview. */
export function getTodaysNutritionOverview(context, dietaryPreference = "none") {
  return ["breakfast", "lunch", "dinner"].map((mealType) => {
    const { recipe } = getMealRecommendation(context, { mealType, dietaryPreference });
    return { mealType, recipe };
  });
}
