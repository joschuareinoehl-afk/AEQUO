/**
 * Pure canvas drawing — no React, no DOM beyond the 2D context it's
 * handed. This is deliberately factored out so the exact same drawing
 * code can be exercised in a standalone test page (see the project's
 * verification notes) as in the real Explore screen — what gets visually
 * checked is byte-for-byte what ships, not a re-implementation of it.
 */

const KIND_GLOW = {
  user: "#1F8A72",
  pillar: null, // uses the pillar's own color
  partner: "#3D8FA6",
  member: "#B23D6B",
  event: "#8A4FC2",
  goal: "#1F8A72",
};

export function drawGraph(ctx, positionedNodes, resolvedEdges, { width, height, selectedId, dark = true }) {
  ctx.clearRect(0, 0, width, height);

  // Background
  const bg = ctx.createRadialGradient(width / 2, height * 0.35, 0, width / 2, height * 0.35, Math.max(width, height) * 0.8);
  if (dark) {
    bg.addColorStop(0, "#132320");
    bg.addColorStop(1, "#0A1412");
  } else {
    bg.addColorStop(0, "#F5F8F6");
    bg.addColorStop(1, "#EAF1EE");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Edges
  for (const e of resolvedEdges) {
    const opacity = Math.min(e.a.opacity ?? 1, e.b.opacity ?? 1);
    ctx.beginPath();
    ctx.moveTo(e.a.x, e.a.y);
    ctx.lineTo(e.b.x, e.b.y);
    ctx.strokeStyle = dark ? `rgba(255,255,255,${0.14 * opacity})` : `rgba(21,36,32,${0.14 * opacity})`;
    ctx.lineWidth = e.kind === "influences" ? 1 : 1.2;
    if (e.kind === "influences") ctx.setLineDash([2, 4]);
    else ctx.setLineDash([]);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Nodes — drawn in two passes (circles, then labels) rather than
  // interleaved, so a later node's circle can never paint over an
  // earlier node's label. Found by looking at the first rendered
  // preview: with interleaved drawing, "Recover" (drawn before its
  // ring-neighbor "Nutrition") lost its label to Nutrition's circle.
  for (const n of positionedNodes) {
    const opacity = n.opacity ?? 1;
    const isSelected = n.id === selectedId;
    const glow = n.kind === "pillar" ? n.data?.color : KIND_GLOW[n.kind] || "#1F8A72";

    ctx.save();
    ctx.globalAlpha = opacity;

    if (n.kind !== "goal") {
      ctx.shadowColor = glow;
      ctx.shadowBlur = n.kind === "user" ? 28 : n.kind === "pillar" ? 18 : 8;
    }

    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fillStyle = n.kind === "user" ? "#1F8A72" : dark ? "rgba(20,32,29,0.92)" : "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = isSelected ? 2.5 : 1.4;
    ctx.strokeStyle = isSelected ? "#FFFFFF" : glow;
    ctx.stroke();
    ctx.restore();
  }

  for (const n of positionedNodes) {
    if (n.r < 14) continue; // keeps small ambient sub-nodes from becoming visual noise
    const opacity = n.opacity ?? 1;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = dark ? "#F5F8F6" : "#152420";
    ctx.font = n.kind === "user" || n.kind === "pillar" ? "600 12px Inter, sans-serif" : "500 10px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(n.label, n.x, n.y + n.r + 14);
    ctx.restore();
  }
}

/** Hit-tests a canvas click/tap point against the last-drawn node positions. */
export function hitTestNode(positionedNodes, x, y) {
  // Iterate in reverse so nodes drawn last (on top) are hit first.
  for (let i = positionedNodes.length - 1; i >= 0; i--) {
    const n = positionedNodes[i];
    const dist = Math.hypot(n.x - x, n.y - y);
    if (dist <= n.r + 6) return n;
  }
  return null;
}
