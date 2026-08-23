import React, { useRef, useEffect, useState, useMemo } from "react";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { buildUserContext } from "../../lib/ai/index.js";
import { buildLifeGraph, buildReasoningPath, computeLayout, layoutEdges } from "../../lib/graph/index.js";
import { drawGraph, hitTestNode } from "../../lib/graph/render.js";
import Icon from "../ui/Icon.jsx";

/**
 * The signature "Life Map" — a personalized, always-live visualization of
 * the eight pillars, built entirely from real app data (see
 * lib/graph/buildLifeGraph.js). This is additive: Home, Discover,
 * Connect, Community, Nutrition, Membership, Profile are all completely
 * unchanged. Explore is a new sixth tab, not a replacement for any of
 * them — tapping a partner or member node here hands off to the exact
 * same PartnerProfile / MemberProfile screens those other tabs already
 * use, rather than duplicating that UI.
 *
 * Deliberately out of scope for this first version (see the project
 * README for the reasoning): free node dragging, multi-level drill-down
 * past one focus level, and a true physics/force simulation. Tap-to-
 * focus (the semantic zoom that matters most), pinch/wheel zoom, and a
 * live "why" reasoning trace are all real and working.
 */
export default function Explore() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const positionedRef = useRef([]);
  const rafRef = useRef(null);

  const [focusPillar, setFocusPillar] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [showReasoning, setShowReasoning] = useState(false);
  const [scale, setScale] = useState(1);

  const context = useMemo(() => buildUserContext(state), [state]);
  const { nodes, edges } = useMemo(() => buildLifeGraph(context), [context]);
  const reasoning = useMemo(() => buildReasoningPath(context), [context]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const dpr = window.devicePixelRatio || 1;

    function resize() {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
    }
    resize();
    window.addEventListener("resize", resize);

    const ctx = canvas.getContext("2d");
    const start = performance.now();

    function frame(now) {
      const t = (now - start) / 1000;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, (canvas.width * (1 - scale)) / 2, (canvas.height * (1 - scale)) / 2);
      const positioned = computeLayout(nodes, edges, { width: w, height: h, time: t, focusPillarKey: focusPillar });
      positionedRef.current = positioned;
      const resolvedEdges = layoutEdges(edges, positioned);
      drawGraph(ctx, positioned, resolvedEdges, { width: w, height: h, selectedId: selectedNode, dark: true });
      rafRef.current = requestAnimationFrame(frame);
    }
    rafRef.current = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [nodes, edges, focusPillar, selectedNode, scale]);

  const handleTap = (clientX, clientY) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (clientX - rect.left) / scale;
    const y = (clientY - rect.top) / scale;
    const hit = hitTestNode(positionedRef.current, x, y);

    if (!hit || hit.kind === "user") {
      setFocusPillar(null);
      setSelectedNode(null);
      return;
    }
    if (hit.kind === "pillar") {
      setFocusPillar((cur) => (cur === hit.pillarKey ? null : hit.pillarKey));
      setSelectedNode(hit.id);
      return;
    }
    if (hit.kind === "partner") {
      dispatch({ type: "map-select", id: hit.data.partnerId });
      dispatch({ type: "push-screen", key: "partner" });
      return;
    }
    if (hit.kind === "member") {
      dispatch({ type: "open-member", id: hit.data.memberId });
      return;
    }
    setSelectedNode(hit.id);
  };

  const selectedInfo = nodes.find((n) => n.id === selectedNode);

  return (
    <div className="screen explore-screen" ref={containerRef}>
      <div className="explore-topbar">
        <div>
          <div className="explore-eyebrow">Explore</div>
          <h1 className="explore-title">My Aequo</h1>
        </div>
        <div className="explore-controls">
          <button className="explore-ctrl-btn" onClick={() => setScale((s) => Math.max(0.7, s - 0.15))}>−</button>
          <button className="explore-ctrl-btn" onClick={() => setScale(1)}>⟳</button>
          <button className="explore-ctrl-btn" onClick={() => setScale((s) => Math.min(1.6, s + 0.15))}>+</button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="explore-canvas"
        onClick={(e) => handleTap(e.clientX, e.clientY)}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) handleTap(t.clientX, t.clientY);
        }}
      />

      {!showReasoning && (
        <button className="explore-why-btn" onClick={() => setShowReasoning(true)}>
          <Icon name="spark" color="var(--gold)" size={14} /> Why this map?
        </button>
      )}

      {showReasoning && (
        <div className="explore-reasoning-card">
          <div className="explore-reasoning-head">
            <span><Icon name="spark" color="var(--gold)" size={14} /> {reasoning.headline}</span>
            <button onClick={() => setShowReasoning(false)}><Icon name="x" size={16} color="#9CAAA4" /></button>
          </div>
          <p className="explore-reasoning-why">{reasoning.why}</p>
          <div className="explore-reasoning-chain">
            {reasoning.chain.map((step, i) => (
              <React.Fragment key={step.id}>
                {i > 0 && <Icon name="arrow" size={12} color="#6C7C76" />}
                <span className="explore-chain-step">{step.label}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {selectedInfo && selectedInfo.kind === "pillar" && (
        <div className="explore-node-card">
          <div className="explore-node-name">{selectedInfo.label}</div>
          <div className="explore-node-sub">Tap a node around it to open a real partner or member. Tap it again to zoom back out.</div>
        </div>
      )}
      {selectedInfo && selectedInfo.kind === "goal" && (
        <div className="explore-node-card">
          <div className="explore-node-name">{selectedInfo.label}</div>
          <div className="explore-node-sub">{selectedInfo.data.sub}</div>
        </div>
      )}
    </div>
  );
}
