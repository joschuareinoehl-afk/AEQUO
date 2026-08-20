import React, { useState } from "react";
import Icon from "../ui/Icon.jsx";
import LoginSheet from "../ui/LoginSheet.jsx";
import { useAppDispatch } from "../../state/store.jsx";

const PILLAR_LABELS = ["Move", "Recover", "Nutrition", "Sleep", "Nature", "Social", "Culture", "Grow"];

function GlobeHero() {
  const cx = 100, cy = 100, R = 92, r = 58;

  const lonEllipses = [-60, -30, 0, 30, 60].map((a) => {
    const rx = R * Math.cos((a * Math.PI) / 180);
    return (
      <ellipse key={"lon" + a} cx={cx} cy={cy} rx={rx} ry={R} fill="none" stroke="#3D8FA6" strokeOpacity="0.28" strokeWidth="0.8" />
    );
  });
  const latEllipses = [-60, -30, 0, 30, 60].map((a) => {
    const y = cy - a * 0.85;
    const ry = 20 - Math.abs(a) * 0.12;
    return (
      <ellipse key={"lat" + a} cx={cx} cy={y} rx={R} ry={ry} fill="none" stroke="#3D8FA6" strokeOpacity="0.2" strokeWidth="0.8" />
    );
  });

  const pts = [];
  for (let i = 0; i < 8; i++) {
    const ang = ((-90 + i * 45) * Math.PI) / 180;
    pts.push({ x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang), ang, label: PILLAR_LABELS[i] });
  }
  const outline = pts.map((p, i) => (i === 0 ? "M" : "L") + p.x + "," + p.y).join(" ") + " Z";

  return (
    <div className="hero-globe-wrap">
      <svg className="hero-globe-svg" viewBox="0 0 200 200">
        <defs>
          <radialGradient id="heroGlobeFill" cx="35%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#EAF1EE" />
            <stop offset="100%" stopColor="#DCEAE4" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={R} fill="url(#heroGlobeFill)" stroke="#3D8FA6" strokeOpacity="0.35" strokeWidth="1.2" />
        {lonEllipses}
        {latEllipses}
        <path d={outline} fill="none" stroke="#1F8A72" strokeOpacity="0.5" strokeWidth="1" />
        {pts.map((p) => (
          <line key={"spoke" + p.label} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="#1F8A72" strokeWidth="1" strokeOpacity="0.45" />
        ))}
        <circle cx={cx} cy={cy} r="4" fill="#1F8A72" />
        {pts.map((p) => (
          <circle key={"node" + p.label} cx={p.x} cy={p.y} r="5" fill="#FFFFFF" stroke="#1F8A72" strokeWidth="2" />
        ))}
      </svg>
      {pts.map((p) => {
        const lx = (cx + (r + 34) * Math.cos(p.ang)) / 200 * 100;
        const ly = (cy + (r + 34) * Math.sin(p.ang)) / 200 * 100;
        return (
          <span key={"label" + p.label} className="hero-pillar-label" style={{ left: lx + "%", top: ly + "%" }}>
            {p.label}
          </span>
        );
      })}
    </div>
  );
}

export default function Hero() {
  const dispatch = useAppDispatch();
  const [showLogin, setShowLogin] = useState(false);
  return (
    <div className="screen hero-screen">
      <GlobeHero />
      <div className="hero-brand">Aequo</div>
      <p className="hero-tagline">Move. Recover. Connect. All in one place.</p>
      <p className="hero-sub">
        An AI lifestyle coach that reads how you feel, connects you to real people nearby, and guides you to the right
        partner for today.
      </p>
      <button className="btn btn-gold btn-block" onClick={() => dispatch({ type: "hero-start" })}>
        Get Started <Icon name="arrow" size={16} />
      </button>
      <button className="link-btn" style={{ marginTop: 18 }} onClick={() => setShowLogin(true)}>
        Already a member? Log in
      </button>
      {showLogin && <LoginSheet onClose={() => setShowLogin(false)} />}
    </div>
  );
}
