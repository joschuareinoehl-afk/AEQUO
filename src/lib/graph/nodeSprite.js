import { lighten, rgba } from "./theme.js";

/**
 * Pre-rendered node glows.
 *
 * Every node is a radial gradient, and on a 3x-density phone the halo of
 * a single pillar covers a few hundred thousand device pixels. Evaluating
 * those gradients per pixel, per node, every frame is what costs the
 * frame rate on mobile: profiling an iPhone-width viewport under CPU
 * throttling showed the halos alone accounting for roughly a third of the
 * frame, and the small nodes' core gradients most of another third —
 * mostly in creating 20-odd gradient objects per frame, not in filling
 * them.
 *
 * A node's glow is shape-invariant: it depends on the colour and the
 * halo-to-core ratio, never on the node's size or position. So it is
 * rendered once into a small offscreen canvas and blitted from then on.
 *
 * Two variants exist because the trade-off differs by node size:
 *   - haloSprite: the outer glow only, for the nine large nodes (user and
 *     pillars). Their cores are still drawn live so they stay crisp at
 *     any zoom, and the halo is soft enough that upscaling never shows.
 *   - glowSprite: halo *and* core baked together, for the small sub-nodes
 *     — there are far more of them, and they are drawn small enough that
 *     the sprite is never upscaled meaningfully.
 */

const SPRITE_PX = 128;
const cache = new Map();

function blank() {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(SPRITE_PX, SPRITE_PX);
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE_PX;
  return c;
}

/** Paints the outer glow, normalised so the sprite's edge is the halo's edge. */
function paintHalo(ctx, color, factor) {
  const R = SPRITE_PX / 2;
  const core = R / factor;
  const g = ctx.createRadialGradient(R, R, core * 0.4, R, R, R);
  g.addColorStop(0, rgba(color, 0.55));
  g.addColorStop(0.45, rgba(color, 0.16));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(R, R, R, 0, Math.PI * 2);
  ctx.fill();
}

/** Paints the node's own disc: a hot, slightly off-centre highlight. */
export function paintCore(ctx, cx, cy, r, color, coreBoost, alpha = 1) {
  const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 0, cx, cy, r);
  g.addColorStop(0, rgba(lighten(color, coreBoost), alpha));
  g.addColorStop(0.6, rgba(lighten(color, 0.15), 0.95 * alpha));
  g.addColorStop(1, rgba(color, 0.9 * alpha));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

export function haloSprite(color, factor) {
  const key = `h|${color}|${factor}`;
  let sprite = cache.get(key);
  if (!sprite) {
    sprite = blank();
    paintHalo(sprite.getContext("2d"), color, factor);
    cache.set(key, sprite);
  }
  return sprite;
}

export function glowSprite(color, factor, coreBoost) {
  const key = `g|${color}|${factor}|${coreBoost}`;
  let sprite = cache.get(key);
  if (!sprite) {
    sprite = blank();
    const ctx = sprite.getContext("2d");
    paintHalo(ctx, color, factor);
    const R = SPRITE_PX / 2;
    paintCore(ctx, R, R, R / factor, color, coreBoost);
    cache.set(key, sprite);
  }
  return sprite;
}

/**
 * Halo radius as a multiple of the node's own radius. `scale` trims the
 * glow on dense phone displays, where halo area — which grows with the
 * square of this factor — is the single biggest per-frame cost.
 */
export function haloFactor(kind, scale = 1) {
  return (kind === "user" ? 4.4 : kind === "pillar" ? 3.4 : 2.8) * scale;
}
