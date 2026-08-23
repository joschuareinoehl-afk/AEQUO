/**
 * The visual vocabulary of the Life Map, kept apart from both the data
 * layer (buildLifeGraph.js) and the renderer (LifeGraph.jsx) so the
 * palette and the sizing curves can be reasoned about — and tuned — on
 * their own. Everything here is a pure function of a node/edge; nothing
 * here touches the canvas or React.
 *
 * This replaces the palette + sizing half of the old hand-rolled
 * render.js. The drawing half is now react-force-graph-2d's job.
 */

/**
 * Per-kind accent, carried over unchanged from the previous render.js so
 * the map keeps the palette the rest of the app was designed against.
 * Pillar nodes don't appear here — they use their own PILLARS color.
 */
export const KIND_GLOW = {
  user: "#7FE9C8",
  partner: "#3D8FA6",
  member: "#B23D6B",
  event: "#8A4FC2",
  goal: "#1F8A72",
};

export const BACKGROUND = "#05100D";

/* ------------------------------------------------------------------ */
/* colour helpers                                                      */
/* ------------------------------------------------------------------ */

const hexCache = new Map();

export function hexToRgb(hex) {
  if (hexCache.has(hex)) return hexCache.get(hex);
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  const rgb = { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  hexCache.set(hex, rgb);
  return rgb;
}

export function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Linear mix in sRGB. Good enough for accents, and cheap enough to call per frame. */
export function mix(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(a.r + (b.r - a.r) * t);
  const g = Math.round(a.g + (b.g - a.g) * t);
  const bl = Math.round(a.b + (b.b - a.b) * t);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

/** Pushes a colour toward white — used for the hot core of a glowing node. */
export function lighten(hex, t) {
  return mix(hex, "#FFFFFF", t);
}

/* ------------------------------------------------------------------ */
/* per-node appearance                                                 */
/* ------------------------------------------------------------------ */

/**
 * A node's accent. Pillar colour wins wherever a node belongs to a
 * pillar — that's what makes sub-nodes read as a coloured *cluster*
 * fanning out from their pillar rather than as unrelated confetti — but
 * each sub-node is pulled a third of the way toward its kind's accent so
 * a partner and a member inside the same cluster stay distinguishable.
 */
export function nodeColor(node, pillarColorByKey) {
  if (node.kind === "user") return KIND_GLOW.user;
  const pillarColor = node.pillarKey ? pillarColorByKey[node.pillarKey] : null;
  if (node.kind === "pillar") return pillarColor || KIND_GLOW.goal;
  const kindColor = KIND_GLOW[node.kind] || KIND_GLOW.goal;
  return pillarColor ? mix(pillarColor, kindColor, 0.35) : kindColor;
}

/**
 * Radius in *graph* units. `prominence` (0–1) is computed in
 * buildLifeGraph.js from the live wearable context — it is the whole
 * personalization layer, so it stays the only thing driving node size.
 */
export function nodeRadius(node) {
  switch (node.kind) {
    case "user":
      return 13;
    case "pillar":
      return 5.5 + node.prominence * 6.5;
    default:
      return 3 + node.prominence * 3.4;
  }
}

/* ------------------------------------------------------------------ */
/* per-edge appearance                                                 */
/* ------------------------------------------------------------------ */

/**
 * Edge kinds carry different meaning, so they get visibly different
 * light. `recommended_because` is the map saying "this is why" — it runs
 * warm and fast. `influences` is the quieter structural claim ("Move
 * influences Sleep") — dashed, dim, slow. `has_pillar` is the spine.
 */
export const EDGE_STYLE = {
  has_pillar: { width: 0.9, alpha: 0.3, dash: null, particles: 2, speed: 0.006, particleWidth: 2.4, warmth: 0.35 },
  recommended_because: { width: 0.7, alpha: 0.26, dash: null, particles: 3, speed: 0.011, particleWidth: 2.6, warmth: 0.7 },
  influences: { width: 0.6, alpha: 0.16, dash: [1.5, 3], particles: 1, speed: 0.0028, particleWidth: 1.5, warmth: 0 },
};

export function edgeStyle(kind) {
  return EDGE_STYLE[kind] || EDGE_STYLE.has_pillar;
}

/** Link distances, in graph units — this is what shapes the radial burst. */
export const LINK_DISTANCE = {
  has_pillar: 95,
  recommended_because: 34,
  influences: 130,
};
