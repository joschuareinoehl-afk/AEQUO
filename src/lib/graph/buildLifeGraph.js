import { PILLARS } from "../../data/mockData.js";
import { PARTNERS, MEMBERS, EVENTS } from "../../data/mockData.js";
import { explainMatch } from "../ai/matching.js";

/**
 * The data model behind Explore. This is deliberately NOT a generic
 * "knowledge graph" — every node here traces back to real data already
 * in the app (the signed-in user's context, real partners, real
 * fictional members, real events), not invented content. That's the
 * difference the spec draws between "a pretty graph" and "a graph that
 * explains the intelligence behind the product."
 *
 * A node: { id, kind, label, pillarKey, level, prominence, data }
 *   - kind: 'user' | 'pillar' | 'partner' | 'member' | 'goal'
 *   - level: 0 (user) | 1 (pillar) | 2 (sub-node under a pillar)
 *   - prominence: 0–1, drives node size — this is the personalization
 *     layer: a pillar the user needs more right now renders larger.
 *
 * An edge: { source, target, kind }
 *   - kind: 'has_pillar' | 'recommended_because' | 'similar_to' | 'located_at'
 *   matches the relationship vocabulary the spec asked for, kept small
 *   and real rather than exhaustive and invented.
 */

const USER_NODE_ID = "user";

function pillarProminence(pillarKey, context) {
  const { recovery, stress, social, goals, interests } = context;
  switch (pillarKey) {
    case "recover":
      return recovery.score < 50 ? 1 : recovery.score < 70 ? 0.6 : 0.3;
    case "sleep":
      return recovery.score < 50 ? 0.85 : 0.4;
    case "move":
      return recovery.score >= 85 && stress.score <= 30 ? 1 : recovery.score < 50 ? 0.3 : 0.6;
    case "nutrition":
      return goals.includes("Nutrition") ? 0.9 : 0.5;
    case "nature":
      return stress.score >= 55 ? 0.8 : 0.45;
    case "social":
      return social.eventsJoined === 0 && social.connectionsMade === 0 ? 0.9 : 0.4;
    case "culture":
      return interests.includes("Culture") || interests.includes("Music") ? 0.75 : 0.35;
    case "grow":
      return goals.includes("Personal Growth") ? 0.85 : 0.35;
    default:
      return 0.5;
  }
}

/** Real partners for a pillar, ranked, capped to a sensible sub-node count. */
function partnerNodesForPillar(pillar, count = 3) {
  return PARTNERS.filter((p) => pillar.partnerCats.includes(p.cat))
    .slice(0, count)
    .map((p) => ({
      id: `partner-${p.id}`,
      kind: "partner",
      label: p.name,
      pillarKey: pillar.key,
      level: 2,
      prominence: 0.5,
      data: { partnerId: p.id, sub: `${p.cat} · ${p.dist}` },
    }));
}

/** Real members, ranked by the same live match score Connect already uses. */
function memberNodesForSocial(context, count = 3) {
  const ranked = MEMBERS.map((m) => ({ m, ...explainMatch(context, m) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
  return ranked.map(({ m, score }) => ({
    id: `member-${m.id}`,
    kind: "member",
    label: m.name,
    pillarKey: "social",
    level: 2,
    prominence: 0.4 + score / 250,
    data: { memberId: m.id, sub: `${score}% match` },
  }));
}

/** Real upcoming events, used for Culture and Social sub-nodes. */
function eventNodesForPillar(pillarKey, count = 2) {
  const pool = pillarKey === "culture" ? EVENTS.filter((e) => e.name.match(/Sound|Rooftop|Mixer/i)) : EVENTS;
  return pool.slice(0, count).map((e) => ({
    id: `event-${e.id}`,
    kind: "event",
    label: e.name,
    pillarKey,
    level: 2,
    prominence: 0.45,
    data: { eventId: e.id, sub: e.type === "challenge" ? e.duration : `${e.day} · ${e.time}` },
  }));
}

/** The user's own stated goals, as Grow sub-nodes — real data, not invented content. */
function goalNodesForGrow(context) {
  return context.goals.slice(0, 3).map((g, i) => ({
    id: `goal-${i}`,
    kind: "goal",
    label: g,
    pillarKey: "grow",
    level: 2,
    prominence: 0.5,
    data: { sub: "Your goal" },
  }));
}

export function buildLifeGraph(context) {
  const nodes = [
    { id: USER_NODE_ID, kind: "user", label: "My Aequo", level: 0, prominence: 1, data: {} },
  ];
  const edges = [];

  for (const pillar of PILLARS) {
    const prominence = pillarProminence(pillar.key, context);
    nodes.push({
      id: `pillar-${pillar.key}`,
      kind: "pillar",
      label: pillar.label,
      pillarKey: pillar.key,
      level: 1,
      prominence,
      data: { color: pillar.color, icon: pillar.icon },
    });
    edges.push({ source: USER_NODE_ID, target: `pillar-${pillar.key}`, kind: "has_pillar" });

    let subNodes = [];
    if (pillar.key === "social") subNodes = memberNodesForSocial(context);
    else if (pillar.key === "grow") subNodes = goalNodesForGrow(context);
    else if (pillar.key === "culture") subNodes = [...partnerNodesForPillar(pillar, 2), ...eventNodesForPillar("culture", 1)];
    else subNodes = partnerNodesForPillar(pillar);

    for (const sub of subNodes) {
      nodes.push(sub);
      edges.push({ source: `pillar-${pillar.key}`, target: sub.id, kind: "recommended_because" });
    }
  }

  // Cross-pillar relationships the spec explicitly asked for — the
  // product philosophy ("Move influences Sleep," etc.) made visible as
  // real edges between pillar nodes, not just user-to-pillar spokes.
  const cross = [
    ["recover", "sleep"],
    ["move", "recover"],
    ["nutrition", "recover"],
    ["nature", "recover"],
    ["culture", "social"],
    ["grow", "move"],
  ];
  for (const [a, b] of cross) {
    edges.push({ source: `pillar-${a}`, target: `pillar-${b}`, kind: "influences" });
  }

  return { nodes, edges };
}

export { USER_NODE_ID };
