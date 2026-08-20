import { PARTNERS, EVENTS, MEMBERS, COMMUNITIES } from "../../data/mockData.js";
import {
  describeReadiness,
  explainTrainingReadiness,
  explainNutrition,
  explainRecovery,
  explainSocial,
} from "./reasoning.js";
import { explainMatch } from "./matching.js";

function partnersByCategory(cat, count = 3) {
  return PARTNERS.filter((p) => p.cat === cat)
    .slice(0, count)
    .map((p) => ({ name: p.name, sub: `${p.cat} · ${p.dist}` }));
}

/* ---------------- Training ---------------- */

export function getTrainingRecommendation(context) {
  const low = context.recovery.score < 50;
  const high = context.recovery.score >= 85 && context.stress.score <= 30;

  const headline = low
    ? "A lighter training day suits you today."
    : high
    ? "Your body is ready to push today."
    : "A moderate session fits today well.";

  const options = low
    ? [{ name: "Mobility Flow", sub: "Stillwater Studio · 0.9 mi" }, ...partnersByCategory("Recovery", 1)]
    : partnersByCategory("Fitness", 3);

  return { headline, why: explainTrainingReadiness(context), options };
}

/** Answers "Should I train today?" as a direct yes/no/moderate call, then the same options. */
export function getTrainingDecision(context) {
  const low = context.recovery.score < 50;
  const high = context.recovery.score >= 85 && context.stress.score <= 30;
  const headline = low
    ? "I'd hold off on high intensity today."
    : high
    ? "Yes — today's a good day to push."
    : "Yes, but keep it moderate.";
  const { options } = getTrainingRecommendation(context);
  return { headline, why: explainTrainingReadiness(context), options };
}

/* ---------------- Recovery ---------------- */

export function getRecoveryRecommendation(context) {
  return {
    headline: "Here's where to recover well today.",
    why: explainRecovery(context),
    options: partnersByCategory("Recovery", 3),
  };
}

/* ---------------- Nutrition ---------------- */

export function getNutritionRecommendation(context) {
  const low = context.recovery.score < 50;
  return {
    headline: low ? "Something light and nutrient-dense today." : "A protein-forward meal will serve you well.",
    why: explainNutrition(context),
    options: partnersByCategory("Nutrition", 2),
  };
}

/* ---------------- Nature ---------------- */

export function getNatureRecommendation(context) {
  return {
    headline: "Time outside is worth carving out today.",
    why: `You've had a fairly indoor-leaning day so far — a short walk or trail session tends to help both recovery and stress, and today's readings (${context.recovery.score}% recovery, ${context.stress.label.toLowerCase()} stress) both point the same way.`,
    options: partnersByCategory("Nature", 2),
  };
}

/* ---------------- Community / weekend ---------------- */

export function getCommunityRecommendation(context, { weekend = false } = {}) {
  const pool = EVENTS.filter((e) => e.type === "event" && (!weekend || e.day === "SATURDAY" || e.day === "SUNDAY"));
  const options = pool.slice(0, 3).map((e) => ({
    name: e.name,
    sub: `${e.day} · ${e.time} · ${e.attendeeIds.length} going`,
  }));
  return {
    headline: weekend ? "Here's what's worth doing this weekend." : "A few community events fit your week.",
    why:
      context.social.eventsJoined === 0
        ? "You haven't joined an event yet this week — showing up in person tends to move the needle more than any single workout."
        : "You're already active in the community — here's what's next.",
    options,
  };
}

/**
 * The recommendation banner at the top of the Community screen. Scores
 * every upcoming event by how well its community's interest tags overlap
 * with the signed-in user's own interests and goals — real personalization
 * from onboarding data, not a fixed pick — and leans on low social
 * activity as a reason to surface something now rather than later.
 */
export function getCommunityHighlight(context) {
  const upcoming = EVENTS.filter((e) => e.type === "event");
  const scored = upcoming
    .map((e) => {
      const community = COMMUNITIES.find((c) => c.id === e.communityId);
      const tags = community?.interestTags || [];
      const interestOverlap = tags.filter((t) => context.interests.includes(t));
      const goalOverlap = tags.filter((t) => context.goals.includes(t));
      return { event: e, community, score: interestOverlap.length * 2 + goalOverlap.length };
    })
    .sort((a, b) => b.score - a.score);

  const best = scored[0];
  const lowSocialActivity = context.social.eventsJoined === 0;
  const dayLabel = best.event.day.charAt(0) + best.event.day.slice(1).toLowerCase();
  const count = best.event.attendeeIds.length;

  return {
    lowSocialActivity,
    headline: lowSocialActivity ? "You haven't had much social activity this week." : "Worth adding to your week.",
    detail: `This ${dayLabel}, ${best.event.name} is happening with ${count} Aequo members — it matches your interests.`,
    event: best.event,
  };
}

/* ---------------- Social / Connect ---------------- */

export function getSocialRecommendation(context) {
  const ranked = MEMBERS
    .map((m) => ({ m, ...explainMatch(context, m) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  const options = ranked.map(({ m, score }) => ({ name: m.name, sub: `${m.role} · ${score}% match` }));
  return {
    headline: "A few people worth connecting with.",
    why: explainSocial(context),
    options,
  };
}

/* ---------------- Primary / "what should I do today" ---------------- */

export function getPrimaryRecommendation(context) {
  const low = context.recovery.score < 50;
  const high = context.recovery.score >= 85 && context.stress.score <= 30;

  const headline = low
    ? "Today calls for a lighter approach."
    : high
    ? "Your body is ready to push today."
    : "A balanced day fits you well.";

  const detail = low
    ? "I'd skip high intensity today — a mobility session, time outside, and an early night will do more for you than another hard workout."
    : high
    ? "A strong window for a demanding strength or performance session. Follow it with a high-protein meal and some time outdoors."
    : "I'd recommend a moderate strength session, a protein-forward meal afterward, and some time outside before the evening.";

  return {
    headline,
    why: describeReadiness(context) + " " + detail,
    actions: low
      ? ["Mobility Flow", "View Meal", "Explore Nearby", "Ask AI"]
      : ["Start Workout", "View Meal", "Explore Nearby", "Ask AI"],
    // The AI Coach chat renders `options` as suggestion cards for every
    // question except this one used to — found during QA: asking "What
    // should I do today?" in chat silently returned no cards at all,
    // while every other question did. `actions` stays as-is (Home's
    // rec-card reads `.actions[0]` directly and must keep working
    // unchanged); `options` is new, reusing the same readiness logic so
    // the two stay consistent with each other.
    options: getTrainingRecommendation(context).options,
  };
}

/* ---------------- Discover / partner highlight ---------------- */

/**
 * The AI banner at the top of Discover. Picks one category based on the
 * signed-in user's current simulated state — recovery, stress, or a
 * strong-readiness window — and surfaces the real matching partners for
 * it, in the exact "here's why, here's what I found" shape requested:
 * a plain-language reason citing the actual reading, then a concrete
 * count of matching offers nearby.
 */
export function getPartnerHighlight(context) {
  let category, headline;
  if (context.recovery.score < 50) {
    category = "Recovery";
    headline = "Your recovery is a bit lower today.";
  } else if (context.stress.score >= 70) {
    category = "Vitamin & Wellness";
    headline = "Your stress is running high today.";
  } else if (context.recovery.score >= 85 && context.stress.score <= 30) {
    category = "Fitness";
    headline = "Your body is ready to push today.";
  } else {
    category = "Nutrition";
    headline = "Here's something that fits your day.";
  }

  const matches = PARTNERS.filter((p) => p.cat === category).slice(0, 3);

  return {
    headline,
    detail: `I found ${matches.length} matching ${category.toLowerCase()} ${matches.length === 1 ? "option" : "offers"} near you.`,
    category,
    partners: matches,
  };
}

export function getTodayPlan(context) {
  const low = context.recovery.score < 50;
  const high = context.recovery.score >= 85;

  if (low) {
    return [
      ["08:00", "Slow Morning Walk"],
      ["10:00", "Mobility & Stretch"],
      ["12:30", "Light, High-Protein Lunch"],
      ["16:00", "Nature — Trailhead Collective"],
      ["19:00", "Cold Plunge Circle"],
      ["21:30", "Wind Down Early"],
    ];
  }
  if (high) {
    return [
      ["07:30", "Strength Training"],
      ["09:00", "Recovery Meal"],
      ["13:00", "Work Block"],
      ["17:00", "Community Run"],
      ["19:30", "Dinner — Root & Bloom"],
      ["22:00", "Wind Down"],
    ];
  }
  return [
    ["08:00", "Morning Walk"],
    ["10:00", "Strength Training"],
    ["12:30", "Recovery Meal"],
    ["16:00", "Nature"],
    ["18:30", "Community Event"],
    ["21:00", "Wind Down"],
  ];
}
