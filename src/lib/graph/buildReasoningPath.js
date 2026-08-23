import { PILLARS } from "../../data/mockData.js";
import { MEMBERS } from "../../data/mockData.js";
import {
  getRecoveryRecommendation,
  getTrainingRecommendation,
  getNatureRecommendation,
} from "../ai/recommendations.js";

/**
 * Turns "why is Aequo recommending this" into an ordered chain of node
 * ids the Explore graph can highlight — the visual trace the spec asks
 * for (state → pillar → activity → place → people there).
 *
 * This does not duplicate any recommendation logic — it calls the exact
 * same functions the AI Coach and Home screen already use, and reads
 * off which real partner they picked. If those functions' logic ever
 * changes, this path updates automatically instead of drifting out of
 * sync with what the app actually recommends elsewhere.
 */
export function buildReasoningPath(context) {
  const low = context.recovery.score < 50;
  const stressed = context.stress.score >= 55;

  let pillarKey, headline, rec;
  if (low) {
    pillarKey = "recover";
    headline = `Recovery is at ${context.recovery.score}%`;
    rec = getRecoveryRecommendation(context);
  } else if (stressed) {
    pillarKey = "nature";
    headline = `Stress is at ${context.stress.score}%`;
    rec = getNatureRecommendation(context);
  } else {
    pillarKey = "move";
    headline = `Recovery is at ${context.recovery.score}%, ready to train`;
    rec = getTrainingRecommendation(context);
  }

  const chain = [
    { id: "user", label: "You" },
    { id: `pillar-${pillarKey}`, label: PILLARS.find((p) => p.key === pillarKey)?.label },
  ];

  const firstOption = rec.options?.[0];
  if (firstOption) {
    // The option's name matches a real partner in that pillar's sub-nodes
    // (built the same way in buildLifeGraph) — reuse that id so the graph
    // can find and highlight the exact same node, not a duplicate.
    chain.push({ id: `place-${firstOption.name}`, label: firstOption.name, sub: firstOption.sub });
  }

  if (pillarKey === "recover" || pillarKey === "move") {
    const nearbyMembers = MEMBERS.filter((m) => m.presence === "here" || m.presence === "nearby").slice(0, 2);
    if (nearbyMembers.length > 0) {
      chain.push({
        id: "people-nearby",
        label: `${nearbyMembers.length} members nearby`,
        sub: nearbyMembers.map((m) => m.name).join(", "),
      });
    }
  }

  return { headline, why: rec.why, chain };
}
