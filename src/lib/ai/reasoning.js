/**
 * Turns a user context into the plain-language "why" behind a
 * recommendation — the part that cites actual numbers instead of just
 * asserting an answer. This is what the coach means when it explains
 * itself, e.g.:
 *
 *   "You slept 7h 42m and your recovery is at 82%. Because of that,
 *    I'd suggest a moderate strength session today, followed by a
 *    protein-forward meal."
 *
 * Kept separate from recommendations.js so the "here are the numbers"
 * sentence and "here's what to do about them" logic can each change
 * independently.
 */

export function describeReadiness(context) {
  const { sleep, recovery, stress } = context;
  return `You slept ${sleep.duration} (${sleep.label.toLowerCase()}) and your recovery is at ${recovery.score}%, with ${stress.label.toLowerCase()} stress.`;
}

export function explainTrainingReadiness(context) {
  const { recovery, stress } = context;
  if (recovery.score < 50) {
    return `Your recovery is at ${recovery.score}%, which is on the low side, and stress is reading ${stress.label.toLowerCase()}. That combination usually means your body benefits more from a lighter day than another hard session.`;
  }
  if (recovery.score >= 85 && stress.score <= 30) {
    return `Recovery is at ${recovery.score}% and stress is low — that's a strong window for a demanding session, more than your body usually gets.`;
  }
  return `Recovery is at ${recovery.score}% and stress is ${stress.label.toLowerCase()} — solid enough for a moderate session without pushing to the edge.`;
}

export function explainNutrition(context) {
  const { recovery, trainingLoad } = context;
  if (recovery.score < 50) {
    return `With recovery at ${recovery.score}%, your body is asking for easier-to-digest, nutrient-dense food rather than a heavy meal.`;
  }
  return `Training load is ${(trainingLoad || "moderate").toLowerCase()} today, so a protein-forward meal will support recovery better than something light.`;
}

export function explainRecovery(context) {
  const { recovery, stress } = context;
  return `Recovery is at ${recovery.score}% and stress is ${stress.label.toLowerCase()} — a short recovery block now tends to pay off more than skipping it.`;
}

export function explainSocial(context) {
  const { social, interests } = context;
  if (social.eventsJoined === 0) {
    return `You haven't joined a community event yet — based on what you're into (${interests.slice(0, 2).join(" and ") || "your interests"}), here's who and what might be worth a look.`;
  }
  return `Based on shared interests and who's active nearby right now, here's who you might want to meet.`;
}
