import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, forwardRef } from "react";
import ForceGraph2D from "react-force-graph-2d";
// force-graph runs its simulation on d3-force-3d, not d3-force. Any
// extra force has to come from the same package or it will be operating
// on a different node representation than the built-in ones.
import { forceCollide, forceRadial } from "d3-force-3d";
import {
  BACKGROUND,
  edgeStyle,
  lighten,
  rgba,
} from "./theme.js";
import { endpointId, toForceGraphData } from "./adapter.js";
import { glowSprite, haloFactor, haloSprite, paintCore } from "./nodeSprite.js";
import "./lifeGraph.css";

/**
 * The Life Map renderer.
 *
 * This replaces the old hand-rolled layout.js (fixed radial rings +
 * per-node oscillation) and render.js (manual Canvas 2D drawing). Both
 * existed only because the environment they were written in had no npm
 * access; the two jobs they did — position the nodes, draw the nodes —
 * are now d3-force's and react-force-graph-2d's, which is what makes the
 * map read as an organic burst rather than a geometric diagram, and
 * gives us particles genuinely travelling along the edges instead of
 * static lines.
 *
 * What is *not* delegated: how a node looks. `nodeCanvasObject` below
 * draws every node by hand so node size keeps coming from the live
 * `prominence` field and node colour keeps coming from the pillar
 * palette — the personalization layer the data model exists for.
 *
 * Deliberately 2D-on-canvas rather than three.js / 3d-force-graph with
 * UnrealBloomPass: the primary device is an iPhone, the graph is ~30
 * real nodes, and a WebGL bloom pipeline would cost roughly an order of
 * magnitude more bundle and GPU for a glow this canvas reproduces with
 * radial gradients. Noted as an upgrade path, not taken.
 */

/** Graph-unit radius the eight pillars are held on. */
const PILLAR_ORBIT = 118;
const CAMERA_MS = 700;

/** Alpha applied to everything outside the current focus/highlight set. */
const DIM = 0.12;
const SEMI = 0.34;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
}

/**
 * Mobile is the primary target, so particle work scales down with the
 * viewport instead of shipping the desktop budget to a phone. Reduced
 * motion drops flowing particles entirely — the map still reads, it just
 * stops moving.
 */
function useMotionBudget() {
  const [budget, setBudget] = useState(() => computeBudget());
  useEffect(() => {
    const onResize = () => setBudget(computeBudget());
    window.addEventListener("resize", onResize);
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    mq?.addEventListener?.("change", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      mq?.removeEventListener?.("change", onResize);
    };
  }, []);
  return budget;
}

function computeBudget() {
  if (prefersReducedMotion()) return { particleScale: 0, haloScale: 1 };
  const w = typeof window === "undefined" ? 1024 : window.innerWidth;
  const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  const phone = w <= 430;
  return {
    // Below ~430px is a phone in portrait: halve the photon count.
    particleScale: phone ? 0.5 : 1,
    // Halo area grows with the square of this factor and is the single
    // largest per-frame cost, so a dense phone display gets a tighter
    // glow. 0.78 is a ~40% cut in filled pixels for a barely visible
    // change in how far the light spreads.
    haloScale: phone || dpr >= 2.5 ? 0.78 : 1,
  };
}

/** Container size, tracked so the canvas can be sized in CSS pixels. */
function useElementSize(ref) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (box) setSize({ width: Math.round(box.width), height: Math.round(box.height) });
    });
    ro.observe(el);
    const rect = el.getBoundingClientRect();
    setSize({ width: Math.round(rect.width), height: Math.round(rect.height) });
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

const LifeGraph = forwardRef(function LifeGraph(
  { graphData, focusPillarKey, highlightIds, selectedId, topInset = 0, bottomInset = 0, onSelectNode, onClearFocus },
  ref
) {
  const containerRef = useRef(null);
  const fgRef = useRef(null);
  const { width, height } = useElementSize(containerRef);
  // The graph is only mounted once the container has been measured, so
  // fgRef stays null through the first render pass. Effects that talk to
  // the graph instance have to wait for this, or they run once against
  // nothing and — since the data never changed — never run again.
  const ready = width > 0 && height > 0;
  const budget = useMotionBudget();
  const [hoverId, setHoverId] = useState(null);

  // force-graph mutates the objects it is handed (positions, velocities,
  // and source/target become node refs), so it gets its own copies.
  const data = useMemo(() => toForceGraphData(graphData), [graphData]);

  const nodeById = useMemo(() => new Map(data.nodes.map((n) => [n.id, n])), [data]);

  /* ---------------------------------------------------------------- */
  /* what is lit and what is dimmed                                    */
  /* ---------------------------------------------------------------- */

  /**
   * One place decides every node's opacity, so focus-dimming and the
   * "why this map?" chain highlight can't disagree with each other. The
   * chain, when open, always wins — it is the map explaining itself.
   */
  const emphasis = useMemo(() => {
    const chain = highlightIds && highlightIds.size > 0 ? highlightIds : null;
    if (chain) {
      return {
        active: true,
        alphaFor: (node) => (chain.has(node.id) ? 1 : DIM),
        isLit: (node) => chain.has(node.id),
      };
    }
    if (focusPillarKey) {
      const inFocus = (node) =>
        node.pillarKey === focusPillarKey || node.kind === "user";
      return {
        active: true,
        alphaFor: (node) => (inFocus(node) ? 1 : node.kind === "pillar" ? SEMI : DIM),
        isLit: inFocus,
      };
    }
    return { active: false, alphaFor: () => 1, isLit: () => true };
  }, [focusPillarKey, highlightIds]);

  const linkAlpha = useCallback(
    (link) => {
      const a = nodeById.get(endpointId(link.source));
      const b = nodeById.get(endpointId(link.target));
      if (!a || !b) return 1;
      return Math.min(emphasis.alphaFor(a), emphasis.alphaFor(b));
    },
    [emphasis, nodeById]
  );

  /* ---------------------------------------------------------------- */
  /* forces — the shape of the burst                                   */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    const fg = fgRef.current;
    if (!fg) return;

    // Per-edge link distance is what separates the three tiers: pillars
    // sit far from the centre, sub-nodes hug their pillar tightly (that
    // tight hug is what makes each cluster read as one coloured band),
    // and cross-pillar "influences" edges stay long and slack so they
    // shape the ring without collapsing it.
    const link = fg.d3Force("link");
    if (link) link.distance((l) => l.distance).strength((l) => (l.kind === "influences" ? 0.04 : l.kind === "has_pillar" ? 0.25 : 1));

    // Repulsion scaled by node size, so a prominent pillar clears more
    // room around itself than a quiet one — prominence shows up in the
    // layout, not only in the node radius.
    const charge = fg.d3Force("charge");
    if (charge) charge.strength((n) => -30 * (n.radius || 4)).distanceMax(520);

    // Left to pure charge + links, the eight pillars drift into an
    // uneven ring: a pillar with three sub-nodes gets shoved outward by
    // their repulsion while Sleep, which has none, collapses toward the
    // centre. A gentle radial force holds every pillar on the same
    // orbit and lets the sub-clusters bloom outside it — the burst stays
    // organic, but it stays legible as eight peers.
    fg.d3Force(
      "orbit",
      forceRadial((n) => (n.level === 1 ? PILLAR_ORBIT : n.level === 2 ? PILLAR_ORBIT + 48 : 0), 0, 0).strength(
        (n) => (n.level === 1 ? 0.9 : n.level === 2 ? 0.05 : 0)
      )
    );

    // Nothing in d3-force stops two nodes occupying the same pixel, and
    // overlapping glows read as one smeared blob. Collision is sized off
    // the drawn radius plus the halo, so clusters stay dense without
    // nodes eating each other.
    fg.d3Force("collide", forceCollide((n) => n.radius * 1.9 + 5).strength(0.85).iterations(2));

    // force-graph installs a centering force by default, which re-centres
    // the *mean* node position on the origin every tick. The user node is
    // already pinned there, so the two anchors disagree: the centering
    // force drags the whole constellation sideways underneath the pinned
    // centre, leaving the burst lopsided and putting the empty pillars
    // (Sleep has no partners, so nothing pushes it outward) far closer to
    // the middle than their peers. The pinned node is the better anchor.
    fg.d3Force("center", null);

    fg.d3ReheatSimulation();
  }, [data, ready]);

  /* ---------------------------------------------------------------- */
  /* camera                                                            */
  /* ---------------------------------------------------------------- */

  /**
   * Frames a subset of the graph in the *visible* part of the canvas.
   *
   * The library's own zoomToFit centres on the whole canvas, which is
   * wrong here: the top of the screen is covered by the title bar and the
   * bottom by the nav bar and, when it is open, the reasoning card — so a
   * chain framed dead-centre ends up underneath the very card explaining
   * it. The insets say how much of the canvas is currently obscured; the
   * camera compensates so the framed nodes land in the band the user can
   * actually see.
   */
  const frameNodes = useCallback(
    (filter, { maxZoom = 3, padding = 60, topInset = 0, bottomInset = 0, ms = CAMERA_MS } = {}) => {
      const fg = fgRef.current;
      if (!fg || !width || !height) return;
      const targets = data.nodes.filter((n) => Number.isFinite(n.x) && Number.isFinite(n.y) && filter(n));
      if (!targets.length) return;

      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const n of targets) {
        x0 = Math.min(x0, n.x - n.radius);
        x1 = Math.max(x1, n.x + n.radius);
        y0 = Math.min(y0, n.y - n.radius);
        y1 = Math.max(y1, n.y + n.radius);
      }

      const availW = Math.max(60, width - padding * 2);
      const availH = Math.max(60, height - topInset - bottomInset - padding * 2);
      const zoom = Math.min(availW / Math.max(1, x1 - x0), availH / Math.max(1, y1 - y0), maxZoom);

      // centerAt puts its argument at the canvas midpoint, so shift the
      // target by half the difference between the obscured edges.
      fg.centerAt((x0 + x1) / 2, (y0 + y1) / 2 + (bottomInset - topInset) / 2 / zoom, ms);
      fg.zoom(zoom, ms);
    },
    [data, width, height]
  );

  /** What the camera should be looking at, given the current state. */
  const frameCurrent = useCallback(
    (ms = CAMERA_MS) => {
      if (highlightIds && highlightIds.size > 0) {
        frameNodes((n) => highlightIds.has(n.id), { maxZoom: 2.8, padding: 56, topInset, bottomInset, ms });
      } else if (focusPillarKey) {
        frameNodes((n) => n.pillarKey === focusPillarKey, { maxZoom: 3, padding: 56, topInset, bottomInset, ms });
      } else {
        frameNodes(() => true, { maxZoom: 2.2, padding: 26, topInset, bottomInset, ms });
      }
    },
    [frameNodes, highlightIds, focusPillarKey, topInset, bottomInset]
  );

  useImperativeHandle(
    ref,
    () => ({
      zoomBy(factor) {
        const fg = fgRef.current;
        if (!fg) return;
        fg.zoom(Math.min(6, Math.max(0.35, fg.zoom() * factor)), 220);
      },
      reset() {
        frameNodes(() => true, { maxZoom: 2.2, padding: 26, topInset, bottomInset });
      },
    }),
    [frameNodes, topInset, bottomInset]
  );

  // Re-frame whenever the view's subject changes: into a pillar, onto the
  // reasoning chain, or back out to the whole map. This is the "semantic
  // zoom" interaction, kept from the Canvas version but now driven by the
  // library's camera instead of a hand-rolled scale factor.
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => frameCurrent(), 40);
    return () => clearTimeout(t);
  }, [ready, frameCurrent]);

  // The engine takes a few seconds to cool, and waiting that long to
  // frame the map means opening Explore onto a tiny knot in the middle of
  // a black screen. Frame early, again once it has mostly settled, and a
  // last time when it stops — but only while the user has not chosen a
  // subject of their own, so this can never yank the camera off a pillar
  // they just tapped.
  const settledRef = useRef(false);
  useEffect(() => {
    settledRef.current = false;
  }, [data, ready]);

  useEffect(() => {
    if (!ready || focusPillarKey || (highlightIds && highlightIds.size > 0)) return;
    const timers = [setTimeout(() => frameCurrent(300), 450), setTimeout(() => frameCurrent(400), 1500)];
    return () => timers.forEach(clearTimeout);
  }, [ready, data, focusPillarKey, highlightIds, frameCurrent]);

  const handleEngineStop = useCallback(() => {
    if (settledRef.current) return;
    settledRef.current = true;
    frameCurrent(400);
  }, [frameCurrent]);

  /* ---------------------------------------------------------------- */
  /* drawing                                                           */
  /* ---------------------------------------------------------------- */

  const paintNode = useCallback(
    (node, ctx, globalScale) => {
      const alpha = emphasis.alphaFor(node);
      if (alpha <= 0.02) return;

      const r = node.radius;
      const color = node.color;
      const isSelected = node.id === selectedId;
      const isHovered = node.id === hoverId;
      const lit = emphasis.isLit(node);

      // Glow: pre-rendered sprites rather than live radial gradients (and
      // never shadowBlur, which is the first thing to drop frames on a
      // phone). The many small sub-nodes take their core from the sprite
      // too; the nine large nodes keep a live core so it stays crisp at
      // any zoom. See nodeSprite.js.
      const factor = haloFactor(node.kind, budget.haloScale);
      const haloR = r * factor;
      ctx.globalAlpha = alpha;
      if (node.level === 2) {
        ctx.drawImage(glowSprite(color, factor, 0.6), node.x - haloR, node.y - haloR, haloR * 2, haloR * 2);
        ctx.globalAlpha = 1;
      } else {
        ctx.drawImage(haloSprite(color, factor), node.x - haloR, node.y - haloR, haloR * 2, haloR * 2);
        ctx.globalAlpha = 1;
        paintCore(ctx, node.x, node.y, r, color, node.kind === "user" ? 0.85 : 0.6, alpha);
      }

      if (isSelected || isHovered) {
        ctx.strokeStyle = rgba("#FFFFFF", isSelected ? 0.9 : 0.45);
        ctx.lineWidth = 1.4 / globalScale;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r + 3 / globalScale, 0, Math.PI * 2);
        ctx.stroke();
      }

      /* labels ------------------------------------------------------ */

      // Pillars and the centre are always named. Sub-node names are the
      // detail layer: at the default framing they would be a wall of
      // overlapping text, so they arrive when you focus a cluster,
      // follow the "why" chain, hover, or zoom in far enough to read
      // them — which is exactly when they mean something.
      const showLabel =
        node.kind === "user" ||
        node.kind === "pillar" ||
        (emphasis.active && lit) ||
        isHovered ||
        globalScale > 1.9;
      if (!showLabel || alpha < 0.25) return;

      const fontPx = (node.kind === "user" ? 12 : node.kind === "pillar" ? 11 : 9.5) / globalScale;
      ctx.font = `${node.level === 2 ? 500 : 600} ${fontPx}px Inter, system-ui, sans-serif`;
      ctx.textAlign = "center";
      // The centre of the map is its most crowded region, so the user's
      // own label sits above its node rather than below, where Sleep and
      // the inner spokes pass through.
      const above = node.kind === "user";
      ctx.textBaseline = above ? "bottom" : "top";
      const y = above ? node.y - r - 5 / globalScale : node.y + r + 4 / globalScale;

      // A dark rim behind the glyphs keeps labels legible where they
      // cross a neighbouring node's halo.
      ctx.lineWidth = 3 / globalScale;
      ctx.strokeStyle = rgba(BACKGROUND, 0.85 * alpha);
      ctx.lineJoin = "round";
      ctx.strokeText(node.label, node.x, y);
      ctx.fillStyle = rgba(node.kind === "pillar" || node.kind === "user" ? "#FFFFFF" : "#D6E3DE", alpha);
      ctx.fillText(node.label, node.x, y);
    },
    [emphasis, selectedId, hoverId, budget.haloScale]
  );

  /**
   * Touch targets. The visible node is a few graph units across; the
   * tappable node is at least 22 CSS px in radius (a 44px target, the
   * standard the rest of this app already holds to) no matter the zoom.
   *
   * Painting nothing leaves a node untappable, which is what dimmed
   * sub-nodes get: at 12% opacity they are context, not targets, and
   * hitting one would open a profile the user never saw themselves aim
   * at. Pillars and the centre stay live at any opacity — they are how
   * you change focus and how you get back out.
   */
  const paintPointerArea = useCallback(
    (node, color, ctx, globalScale) => {
      const reachable = node.level < 2 || emphasis.alphaFor(node) > 0.3;
      if (!reachable) return;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(node.x, node.y, Math.max(node.radius, 22 / globalScale), 0, Math.PI * 2);
      ctx.fill();
    },
    [emphasis]
  );

  /* ---------------------------------------------------------------- */
  /* interaction                                                       */
  /* ---------------------------------------------------------------- */

  const handleNodeClick = useCallback(
    (node) => {
      if (!node) return;
      onSelectNode?.(node);
    },
    [onSelectNode]
  );

  /**
   * Per-link appearance, computed once per state change instead of per
   * frame. force-graph calls every link accessor on every link on every
   * frame; doing the Map lookups and building the rgba() strings in there
   * allocated a few hundred short-lived strings a frame, purely to
   * produce values that only change when the emphasis does.
   */
  const linkStyles = useMemo(() => {
    const m = new Map();
    for (const link of data.links) {
      const style = edgeStyle(link.kind);
      const a = linkAlpha(link);
      const source = nodeById.get(endpointId(link.source));
      const base = source?.color || "#7FE9C8";
      const lit = a > 0.5;
      m.set(link, {
        color: rgba(base, style.alpha * a),
        width: style.width,
        dash: style.dash,
        speed: style.speed,
        particleWidth: style.particleWidth,
        particles: Math.max(0, Math.round(style.particles * budget.particleScale * (lit ? 1 : 0.5))),
        // Warmth is the visible difference between "this is why we are
        // recommending it" and the quieter structural edges: the same
        // accent, pushed toward white and toward full opacity.
        particleColor: rgba(
          lighten(base, 0.25 + style.warmth * 0.6),
          Math.min(1, (0.5 + style.warmth * 0.5) * a * 1.6)
        ),
      });
    }
    return m;
  }, [data, linkAlpha, nodeById, budget.particleScale]);

  const linkProp = useCallback(
    (key, fallback) => (link) => linkStyles.get(link)?.[key] ?? fallback,
    [linkStyles]
  );

  return (
    <div className="lifegraph" ref={containerRef}>
      {ready && (
        <ForceGraph2D
          ref={fgRef}
          width={width}
          height={height}
          graphData={data}
          backgroundColor="rgba(0,0,0,0)"
          /* nodes */
          nodeId="id"
          nodeLabel={() => ""}
          nodeCanvasObject={paintNode}
          nodePointerAreaPaint={paintPointerArea}
          /* links */
          linkColor={linkProp("color", "rgba(255,255,255,0.1)")}
          linkWidth={linkProp("width", 1)}
          linkLineDash={linkProp("dash", null)}
          linkDirectionalParticles={linkProp("particles", 0)}
          linkDirectionalParticleSpeed={linkProp("speed", 0.006)}
          linkDirectionalParticleWidth={linkProp("particleWidth", 2)}
          linkDirectionalParticleColor={linkProp("particleColor", "#FFFFFF")}
          /* engine */
          d3AlphaDecay={0.035}
          d3VelocityDecay={0.34}
          warmupTicks={140}
          cooldownTime={3200}
          onEngineStop={handleEngineStop}
          /* interaction */
          minZoom={0.3}
          maxZoom={6}
          enableNodeDrag={false}
          onNodeClick={handleNodeClick}
          onNodeHover={(n) => setHoverId(n?.id ?? null)}
          onBackgroundClick={() => onClearFocus?.()}
        />
      )}
    </div>
  );
});

export default LifeGraph;
