import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { buildUserContext } from "../../lib/ai/index.js";
import {
  buildLifeGraph,
  buildReasoningPath,
  graphSignature,
  resolveReasoningNodeIds,
  LifeGraph,
  PILLAR_COLOR_BY_KEY,
} from "../../lib/graph/index.js";
import { PILLARS } from "../../data/mockData.js";
import Icon from "../ui/Icon.jsx";
import "../../lib/graph/lifeGraph.css";

/**
 * The signature "Life Map" — a personalized, always-live visualization of
 * the eight pillars, built entirely from real app data (see
 * lib/graph/buildLifeGraph.js). Every node traces back to something the
 * product actually knows: a real partner, a real member with a live
 * match score, one of the user's own goals, and a per-pillar prominence
 * derived from the current wearable context.
 *
 * This screen is the shell only. Positioning and drawing moved to
 * lib/graph/LifeGraph.jsx, which runs d3-force through
 * react-force-graph-2d instead of the hand-rolled radial layout and
 * Canvas 2D painter this screen used to drive frame by frame. The
 * hand-off behaviour is deliberately unchanged: tapping a partner or
 * member node dispatches into the exact same PartnerProfile /
 * MemberProfile screens the other tabs use, rather than duplicating
 * that UI here.
 */
/** Height of the bottom nav, which floats over every screen from outside it. */
const NAV_INSET = 84;
/** Height of the Explore title bar and its zoom controls. */
const TOPBAR_INSET = 78;

export default function Explore() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const graphRef = useRef(null);
  const chromeRef = useRef(null);

  const [focusPillar, setFocusPillar] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [showReasoning, setShowReasoning] = useState(false);

  const context = useMemo(() => buildUserContext(state), [state]);
  const built = useMemo(() => buildLifeGraph(context), [context]);
  const reasoning = useMemo(() => buildReasoningPath(context), [context]);

  // buildUserContext/buildLifeGraph return fresh objects on every render,
  // and handing force-graph a new dataset restarts its simulation. Pin
  // the data to a signature of what is actually on the map so the layout
  // only re-seeds when the map itself changed, not on every re-render.
  const signature = useMemo(() => graphSignature(built), [built]);
  const graphData = useMemo(() => built, [signature]); // eslint-disable-line react-hooks/exhaustive-deps

  const highlightIds = useMemo(
    () => (showReasoning ? resolveReasoningNodeIds(reasoning.chain, graphData.nodes) : null),
    [showReasoning, reasoning, graphData]
  );

  const handleSelectNode = useCallback(
    (node) => {
      // Unchanged hand-off contract: partner and member nodes open the
      // real profile screens; nothing about those screens lives here.
      if (node.kind === "partner") {
        dispatch({ type: "map-select", id: node.data.partnerId });
        dispatch({ type: "push-screen", key: "partner" });
        return;
      }
      if (node.kind === "member") {
        dispatch({ type: "open-member", id: node.data.memberId });
        return;
      }
      if (node.kind === "user") {
        setFocusPillar(null);
        setSelectedNode(null);
        return;
      }
      if (node.kind === "pillar") {
        setFocusPillar((cur) => (cur === node.pillarKey ? null : node.pillarKey));
        setSelectedNode((cur) => (cur === node.id ? null : node.id));
        return;
      }
      setSelectedNode(node.id);
    },
    [dispatch]
  );

  const clearFocus = useCallback(() => {
    setFocusPillar(null);
    setSelectedNode(null);
  }, []);

  const togglePillar = useCallback((key) => {
    setFocusPillar((cur) => (cur === key ? null : key));
    setSelectedNode((cur) => (cur === `pillar-${key}` ? null : `pillar-${key}`));
  }, []);

  const selectedInfo = graphData.nodes.find((n) => n.id === selectedNode);
  const showNodeCard = !showReasoning && !!selectedInfo && (selectedInfo.kind === "pillar" || selectedInfo.kind === "goal" || selectedInfo.kind === "event");

  // How much of the map is hidden behind the bottom chrome. The camera
  // needs this: framing the reasoning chain dead-centre of the canvas
  // would put it underneath the very card that is explaining it. The
  // bottom nav overlaps the screen from outside it, so it contributes a
  // floor that applies even with no card open.
  const [bottomInset, setBottomInset] = useState(NAV_INSET);
  useLayoutEffect(() => {
    const el = chromeRef.current;
    const screen = el?.closest(".explore-screen");
    if (!el || !screen) {
      setBottomInset(NAV_INSET);
      return;
    }
    const measure = () =>
      setBottomInset(Math.max(NAV_INSET, Math.round(screen.getBoundingClientRect().bottom - el.getBoundingClientRect().top)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showReasoning, showNodeCard]);

  return (
    <div className="screen explore-screen">
      <LifeGraph
        ref={graphRef}
        graphData={graphData}
        focusPillarKey={focusPillar}
        highlightIds={highlightIds}
        selectedId={selectedNode}
        topInset={TOPBAR_INSET}
        bottomInset={bottomInset}
        onSelectNode={handleSelectNode}
        onClearFocus={clearFocus}
      />

      <div className="explore-topbar">
        <div>
          <div className="explore-eyebrow">Explore</div>
          <h1 className="explore-title">My Aequo</h1>
        </div>
        <div className="explore-controls">
          <button className="explore-ctrl-btn" aria-label="Zoom out" onClick={() => graphRef.current?.zoomBy(1 / 1.35)}>−</button>
          <button
            className="explore-ctrl-btn"
            aria-label="Reset view"
            onClick={() => {
              clearFocus();
              graphRef.current?.reset();
            }}
          >
            ⟳
          </button>
          <button className="explore-ctrl-btn" aria-label="Zoom in" onClick={() => graphRef.current?.zoomBy(1.35)}>+</button>
        </div>
      </div>

      {/* The floating category list: the eight pillars, colour-coded to
          match their cluster on the map, and the keyboard/screen-reader
          route into the same focus interaction as tapping a node. */}
      <nav className="lifegraph-legend" aria-label="Pillars">
        {PILLARS.map((p) => (
          <button
            key={p.key}
            type="button"
            className={
              "lifegraph-legend-item" +
              (focusPillar === p.key ? " is-active" : "") +
              (focusPillar && focusPillar !== p.key ? " is-muted" : "")
            }
            aria-pressed={focusPillar === p.key}
            onClick={() => togglePillar(p.key)}
          >
            <span className="lifegraph-legend-dot" style={{ background: PILLAR_COLOR_BY_KEY[p.key], color: PILLAR_COLOR_BY_KEY[p.key] }} />
            <span className="lifegraph-legend-label">{p.label}</span>
          </button>
        ))}
      </nav>

      {!showReasoning && (
        <button className="explore-why-btn" onClick={() => setShowReasoning(true)}>
          <Icon name="spark" color="var(--gold)" size={14} /> Why this map?
        </button>
      )}

      {showReasoning && (
        <div className="explore-reasoning-card" ref={chromeRef}>
          <div className="explore-reasoning-head">
            <span><Icon name="spark" color="var(--gold)" size={14} /> {reasoning.headline}</span>
            <button onClick={() => setShowReasoning(false)} aria-label="Close"><Icon name="x" size={16} color="#9CAAA4" /></button>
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

      {showNodeCard && (
        <div className="explore-node-card" ref={chromeRef}>
          <div className="explore-node-name">{selectedInfo.label}</div>
          <div className="explore-node-sub">
            {selectedInfo.kind === "pillar"
              ? "Tap a node around it to open a real partner or member. Tap it again to zoom back out."
              : selectedInfo.data?.sub}
          </div>
        </div>
      )}
    </div>
  );
}
