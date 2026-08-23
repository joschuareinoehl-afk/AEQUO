import { PILLARS } from "../../data/mockData.js";
import { LINK_DISTANCE, nodeColor, nodeRadius } from "./theme.js";

/**
 * A thin translation layer between the app's graph data model and what
 * react-force-graph-2d wants. It deliberately does not re-model
 * anything: buildLifeGraph.js stays the single source of truth for what
 * is on the map and why, and this file only renames `edges` → `links`,
 * pre-computes the two derived fields the renderer reads every frame
 * (colour, radius), and seeds sensible starting positions.
 */

export const PILLAR_COLOR_BY_KEY = Object.fromEntries(PILLARS.map((p) => [p.key, p.color]));
export const PILLAR_ORDER = PILLARS.map((p) => p.key);

/** Stable id for a link, usable as a Set key and a React key. */
export function linkId(link) {
  return `${endpointId(link.source)}→${endpointId(link.target)}`;
}

/**
 * force-graph replaces a link's `source`/`target` strings with the node
 * objects themselves once the simulation is initialised, so every
 * accessor has to tolerate both shapes.
 */
export function endpointId(endpoint) {
  return typeof endpoint === "object" && endpoint !== null ? endpoint.id : endpoint;
}

/**
 * A signature of everything about the graph that should force a
 * re-layout. React re-renders Explore whenever any app state changes,
 * and buildUserContext/buildLifeGraph hand back fresh objects each time
 * — feeding those straight to force-graph would re-seed the simulation
 * on every render and the map would never settle. Memoising on this
 * string means the layout only restarts when the map genuinely changed.
 */
export function graphSignature({ nodes, edges }) {
  return (
    nodes.map((n) => `${n.id}:${n.prominence.toFixed(3)}`).join(",") +
    "|" +
    edges.map((e) => `${e.source}>${e.target}`).join(",")
  );
}

/**
 * Seeds each node near where it will end up, so the first frame is
 * already a radial burst instead of the random blob d3-force starts
 * from. Purely cosmetic — the simulation is free to move them.
 */
function seedPosition(node, pillarIndex, subIndex, subCount) {
  if (node.level === 0) return { x: 0, y: 0 };
  const pillarAngle = (pillarIndex / PILLAR_ORDER.length) * Math.PI * 2 - Math.PI / 2;
  if (node.level === 1) {
    return { x: Math.cos(pillarAngle) * 95, y: Math.sin(pillarAngle) * 95 };
  }
  const spread = subCount > 1 ? (subIndex / (subCount - 1) - 0.5) * 0.8 : 0;
  const a = pillarAngle + spread;
  return { x: Math.cos(a) * 132, y: Math.sin(a) * 132 };
}

/**
 * `{nodes, edges}` from buildLifeGraph → `{nodes, links}` for
 * react-force-graph-2d. Returns fresh objects every call: force-graph
 * mutates what it is given (x/y/vx/vy, and source/target become node
 * refs), so it must never be handed the memoised build output directly.
 */
export function toForceGraphData({ nodes, edges }) {
  const subCounters = {};
  for (const n of nodes) {
    if (n.level === 2) subCounters[n.pillarKey] = (subCounters[n.pillarKey] || 0) + 1;
  }
  const subSeen = {};

  const fgNodes = nodes.map((n) => {
    const pillarIndex = Math.max(0, PILLAR_ORDER.indexOf(n.pillarKey));
    let subIndex = 0;
    if (n.level === 2) {
      subIndex = subSeen[n.pillarKey] || 0;
      subSeen[n.pillarKey] = subIndex + 1;
    }
    const { x, y } = seedPosition(n, pillarIndex, subIndex, subCounters[n.pillarKey] || 1);
    return {
      ...n,
      x,
      y,
      // The user node is the anchor the whole burst radiates from.
      ...(n.level === 0 ? { fx: 0, fy: 0 } : null),
      color: nodeColor(n, PILLAR_COLOR_BY_KEY),
      radius: nodeRadius(n),
    };
  });

  const fgLinks = edges.map((e) => ({
    source: e.source,
    target: e.target,
    kind: e.kind,
    distance: LINK_DISTANCE[e.kind] ?? LINK_DISTANCE.has_pillar,
  }));

  return { nodes: fgNodes, links: fgLinks };
}

/**
 * Turns buildReasoningPath()'s chain into the set of node ids the map
 * should light up.
 *
 * The chain speaks in the recommendation engine's own terms — a step is
 * `place-<partner name>` or the synthetic `people-nearby` — because
 * buildReasoningPath is shared with the AI Coach and Home and must not
 * be bent to the map's id scheme. Resolving that here (by label, and by
 * reading the member names the step already lists) keeps the "why" chain
 * and the map in sync without touching buildReasoningPath.js.
 */
export function resolveReasoningNodeIds(chain, nodes) {
  const ids = new Set();
  const add = (id) => id && ids.add(id);

  for (const step of chain) {
    if (step.id.startsWith("place-")) {
      const name = step.id.slice("place-".length);
      const match = nodes.find((n) => n.level === 2 && n.label === name);
      add(match?.id);
    } else if (step.id === "people-nearby") {
      const names = (step.sub || "").split(",").map((s) => s.trim()).filter(Boolean);
      for (const name of names) {
        const match = nodes.find((n) => n.kind === "member" && n.label === name);
        add(match?.id);
      }
    } else {
      add(nodes.find((n) => n.id === step.id)?.id);
    }
  }

  // A highlighted sub-node with no highlighted parent reads as a node
  // floating unexplained, so pull each one's pillar into the chain too —
  // that is what lets the connecting edges light up as a single trace.
  for (const id of [...ids]) {
    const node = nodes.find((n) => n.id === id);
    if (node?.level === 2) add(`pillar-${node.pillarKey}`);
  }

  return ids;
}
