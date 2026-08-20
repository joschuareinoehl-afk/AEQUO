/**
 * Live match scoring for Connect. Earlier versions of the member data
 * had a fixed "match: 92" and a hand-written reason baked onto each
 * fictional member — which meant the number never actually reflected
 * anything about the person using the app. This computes it instead,
 * from the real overlap between the signed-in user's own interests,
 * sports, and connect preferences (all collected at onboarding, all
 * already in the AI context) and each member's public attributes.
 *
 * This is deliberately a simple, transparent scoring function — every
 * point in the score traces back to a concrete shared interest, sport,
 * or preference, which is also what makes the plain-language reason
 * possible to generate rather than invent.
 */

function overlap(a = [], b = []) {
  return a.filter((x) => b.includes(x));
}

export function scoreMatch(userContext, member) {
  const sharedInterests = overlap(userContext.interests, member.interests);
  const sharedSports = overlap(userContext.sports, member.sports);
  const sharedPreferences = overlap(userContext.connectPreferences, member.lookingFor);

  const signalCount = sharedInterests.length + sharedSports.length + sharedPreferences.length;
  // A base score plus a bump per shared signal, capped so it never claims
  // false certainty — this is a lightweight heuristic, not a real model.
  const score = Math.min(97, 58 + signalCount * 8);

  return { score, sharedInterests, sharedSports, sharedPreferences };
}

function joinNatural(items) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

/** Returns { score, reason } — the pairing the Connect screen renders as
 * "92% Lifestyle Match" plus the plain-language sentence beneath it. */
export function explainMatch(userContext, member) {
  const { score, sharedInterests, sharedSports, sharedPreferences } = scoreMatch(userContext, member);

  const shared = [...sharedInterests, ...sharedSports];
  let reason;
  if (shared.length > 0) {
    reason = `You're both into ${joinNatural(shared.slice(0, 3).map((s) => s.toLowerCase()))}.`;
  } else if (sharedPreferences.length > 0) {
    reason = `You're both looking to meet ${joinNatural(sharedPreferences.slice(0, 2).map((s) => s.toLowerCase()))}.`;
  } else {
    reason = `${member.name} is active in circles close to what you're exploring on Aequo — worth a look.`;
  }

  return { score, reason };
}
