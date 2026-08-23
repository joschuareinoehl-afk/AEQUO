/**
 * Positions every node for the Explore canvas. Deliberately a radial
 * layout (rings around the user) with a small continuous oscillation
 * per node, rather than a full physics/force simulation — this is the
 * "realistic first version" tradeoff: predictable, cheap to compute
 * every frame, impossible to explode or jitter unpredictably, while
 * still reading as organic and alive (the spec's "breathing" quality)
 * because of the oscillation layer. A true force-directed simulation
 * (d3-force or a hand-rolled one) is a reasonable later upgrade once
 * the node count grows well beyond what a clean radial layout can
 * still read clearly — noted in the README, not attempted here.
 */

// Deterministic per-node phase, so the same node always oscillates the
// same way frame to frame (no Math.random() — that would make positions
// non-reproducible, which makes this impossible to unit test).
function seedFromId(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % 1000 / 1000;
}

export function computeLayout(nodes, edges, { width, height, time = 0, focusPillarKey = null }) {
  const cx = width / 2;
  const cy = height / 2;
  const baseR1 = Math.min(width, height) * 0.3;
  const pillars = nodes.filter((n) => n.level === 1);
  const positioned = new Map();

  const user = nodes.find((n) => n.level === 0);
  if (user) {
    positioned.set(user.id, { ...user, x: cx, y: cy, r: 30 });
  }

  pillars.forEach((p, i) => {
    const seed = seedFromId(p.id);
    const isFocused = focusPillarKey === p.pillarKey;
    const anyFocus = !!focusPillarKey;

    let angle, radius, size;
    if (isFocused) {
      angle = -Math.PI / 2;
      radius = baseR1 * 0.5;
      size = 26 + p.prominence * 16;
    } else if (anyFocus) {
      // Redistribute the remaining pillars around the outer ring, skipping
      // the angle slot the focused one vacated.
      const others = pillars.filter((x) => x.pillarKey !== focusPillarKey);
      const idx = others.findIndex((x) => x.id === p.id);
      angle = (idx / Math.max(1, others.length)) * Math.PI * 2 - Math.PI / 2;
      radius = baseR1 * 1.15;
      size = 12 + p.prominence * 8;
    } else {
      angle = (i / pillars.length) * Math.PI * 2 - Math.PI / 2;
      radius = baseR1;
      size = 18 + p.prominence * 22;
    }

    const wobble = 4;
    const x = cx + Math.cos(angle) * radius + Math.sin(time * 0.6 + seed * 10) * wobble;
    const y = cy + Math.sin(angle) * radius + Math.cos(time * 0.5 + seed * 10) * wobble;
    positioned.set(p.id, { ...p, x, y, r: size, angle });
  });

  const subsByPillar = {};
  for (const n of nodes) {
    if (n.level === 2) {
      subsByPillar[n.pillarKey] = subsByPillar[n.pillarKey] || [];
      subsByPillar[n.pillarKey].push(n);
    }
  }

  for (const pillarKey of Object.keys(subsByPillar)) {
    const parent = positioned.get(`pillar-${pillarKey}`);
    if (!parent) continue;
    const subs = subsByPillar[pillarKey];
    const isFocused = focusPillarKey === pillarKey;
    const spreadRadius = isFocused ? 105 : 46;
    const arc = Math.PI * 0.7;
    subs.forEach((s, i) => {
      const seed = seedFromId(s.id);
      const t = subs.length > 1 ? i / (subs.length - 1) - 0.5 : 0;
      const angle = (parent.angle || 0) + t * arc;
      const wobble = 3;
      const x = parent.x + Math.cos(angle) * spreadRadius + Math.sin(time * 0.8 + seed * 10) * wobble;
      const y = parent.y + Math.sin(angle) * spreadRadius + Math.cos(time * 0.7 + seed * 10) * wobble;
      const size = isFocused ? 12 + s.prominence * 10 : 6 + s.prominence * 4;
      positioned.set(s.id, { ...s, x, y, r: size, opacity: isFocused ? 1 : anyFocusOpacity(focusPillarKey) });
    });
  }

  return nodes.map((n) => positioned.get(n.id)).filter(Boolean);
}

function anyFocusOpacity(focusPillarKey) {
  return focusPillarKey ? 0.12 : 0.55;
}

/** Resolves each edge's two endpoints to positioned coordinates, dropping
 * any edge whose node isn't in this layout pass (defensive — should not
 * normally happen if buildLifeGraph and computeLayout stay in sync). */
export function layoutEdges(edges, positionedNodes) {
  const byId = new Map(positionedNodes.map((n) => [n.id, n]));
  return edges
    .map((e) => ({ ...e, a: byId.get(e.source), b: byId.get(e.target) }))
    .filter((e) => e.a && e.b);
}
