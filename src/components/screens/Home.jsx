import React, { useMemo, useState, useEffect } from "react";
import Icon from "../ui/Icon.jsx";
import TopBar from "../ui/TopBar.jsx";
import Ring from "../ui/Ring.jsx";
import Skeleton from "../ui/Skeleton.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { buildUserContext, askAI, getTodayPlan } from "../../lib/ai/index.js";

function HomeSkeleton() {
  return (
    <div className="screen scroll home">
      <TopBar title="Aequo" />
      <Skeleton width={160} height={26} radius={6} style={{ marginBottom: 8 }} />
      <Skeleton width={220} height={14} radius={6} style={{ marginBottom: 20 }} />
      <Skeleton height={128} radius={22} style={{ marginBottom: 16 }} />
      <Skeleton height={168} radius={22} style={{ marginBottom: 16 }} />
      <Skeleton height={140} radius={16} />
    </div>
  );
}

export default function Home() {
  const state = useAppState();
  const dispatch = useAppDispatch();

  // The original prototype had no concept of a loading state anywhere
  // (there was nothing async to wait on). This brief, deliberate delay is
  // purely presentational — it's the seam Stage 2 plugs a real fetch into
  // ("is the wearable + AI data back yet?") without any visible change to
  // the rest of the screen once that becomes real network data.
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 420);
    return () => clearTimeout(t);
  }, []);

  // The context is what "the AI" actually reasons over — sleep, recovery,
  // stress, goals, interests, social activity, all in one place. Home
  // asks the same askAI("today", ...) seam the chat uses, so there's one
  // recommendation engine for the whole app, not two.
  const context = useMemo(() => buildUserContext(state), [state]);
  const recommendation = useMemo(() => askAI("today", context), [context]);
  const plan = useMemo(() => getTodayPlan(context), [context]);

  const openAI = () => dispatch({ type: "open-ai" });

  if (loading) return <HomeSkeleton />;

  return (
    <div className="screen scroll home">
      <TopBar title="Aequo" />
      <div className="greet">Good morning.</div>
      <div className="greet-sub">Here's how your day is shaping up.</div>

      <div className="vitals-card" onClick={() => dispatch({ type: "open-wearable" })}>
        <div className="vitals-head">
          <span className="lbl">
            <Icon name="watch" color="var(--gold)" size={13} /> My Band — Simulated
          </span>
          <Icon name="chevron" color="#9CAAA4" size={16} />
        </div>
        <div className="vitals-row">
          <div className="vring-wrap">
            <Ring value={context.sleep.score} color="#1F8A72" />
            <div className="vring-label">Sleep</div>
          </div>
          <div className="vring-wrap">
            <Ring value={context.recovery.score} color="#3D8FA6" />
            <div className="vring-label">Recovery</div>
          </div>
          <div className="vitals-divider" />
          <div className="vitals-stats">
            <div className="vitals-stat-row">
              <span className="vitals-stat-val">{context.heartRate}</span>
              <span className="vitals-stat-label">HR bpm</span>
            </div>
            <div className="vitals-stat-row">
              <span className="vitals-stat-val">{context.steps.toLocaleString()}</span>
              <span className="vitals-stat-label">Steps</span>
            </div>
          </div>
        </div>
      </div>

      <div className="rec-card">
        <div className="rec-head">
          <Icon name="spark" color="var(--gold-soft)" size={15} />
          <span className="lbl">AI Recommendation</span>
        </div>
        <h3>{recommendation.headline}</h3>
        <p>{recommendation.why}</p>
        <div className="rec-actions">
          <button className="btn btn-gold btn-sm" onClick={openAI}>{recommendation.actions[0]}</button>
          <button className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "push-screen", key: "nutrition" })}>
            View Meal
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "set-tab", key: "discover" })}>
            Explore Nearby
          </button>
          <button className="btn btn-outline btn-sm" onClick={openAI}>Ask AI</button>
        </div>
      </div>

      <div className="section-label">Today's Plan</div>
      <div className="card" style={{ padding: "6px 18px" }}>
        {plan.map(([time, item]) => (
          <div className="plan-row" key={time}>
            <div className="plan-time">{time}</div>
            <div className="plan-item">{item}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
