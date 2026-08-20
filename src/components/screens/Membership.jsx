import React from "react";
import Icon from "../ui/Icon.jsx";
import TopBar from "../ui/TopBar.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { MEMBERSHIP_TIERS, MEMBERSHIP_BENEFIT_CATEGORIES, FUTURE_REVENUE_STREAMS } from "../../data/mockData.js";

// Of the seven prepared revenue streams, these four are genuinely
// user-facing future offerings worth teasing here. Partner commissions,
// booking fees, and ticketed events are monetization mechanics of
// features that already exist (Discover bookings, Community events) —
// nothing new for a member to look forward to, so they're documented in
// the data layer and the README, not shown as a card here.
const USER_FACING_STREAM_KEYS = ["products", "supplements", "wearable", "corporate"];

export default function Membership() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const roadmapStreams = FUTURE_REVENUE_STREAMS.filter((s) => USER_FACING_STREAM_KEYS.includes(s.key));

  return (
    <div className="screen scroll membership">
      <TopBar back />
      <div style={{ padding: "0 22px" }}>
        <div className="eyebrow">Membership</div>
        <h1 style={{ fontSize: 24, margin: "8px 0 8px" }}>Choose your plan.</h1>
        <p style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: "var(--muted)", marginBottom: 22, lineHeight: 1.55 }}>
          No payment is collected in this preview — selecting a plan below simulates the change instantly.
        </p>

        {MEMBERSHIP_TIERS.map((t) => {
          const on = state.membership === t.key;
          return (
            <div className={"tier-card" + (t.featured ? " featured" : "")} key={t.key}>
              {t.featured && <span className="tier-badge">MOST POPULAR</span>}
              <div className="tier-name">{t.name}</div>
              <div className="tier-tagline">{t.tagline}</div>
              <div className="tier-price">{t.price}</div>

              {MEMBERSHIP_BENEFIT_CATEGORIES.map((cat) => (
                <div className="tier-feat" key={cat.key}>
                  <Icon name="check" color="var(--sage)" size={15} />
                  <span>
                    <span className="tier-feat-label">{cat.label}</span>
                    {t.benefits[cat.key]}
                  </span>
                </div>
              ))}

              <button
                className={"btn btn-block " + (on ? "btn-outline on" : "btn-gold")}
                style={{ marginTop: 16 }}
                onClick={() => dispatch({ type: "select-membership", key: t.key })}
              >
                {on ? "Current Plan" : "Select " + t.name}
              </button>
            </div>
          );
        })}

        <div className="section-label" style={{ marginTop: 24 }}>Coming to Aequo</div>
        <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12.5, color: "var(--muted)", marginBottom: 14, lineHeight: 1.55 }}>
          Membership is just the start — here's what's planned beyond it.
        </p>
        <div className="roadmap-grid">
          {roadmapStreams.map((s) => (
            <div className="roadmap-card" key={s.key}>
              <div className="roadmap-icon"><Icon name={s.icon} color="var(--gold)" size={16} /></div>
              <div className="roadmap-label">{s.label}</div>
              <div className="roadmap-desc">{s.desc}</div>
              <span className="roadmap-soon">Coming later</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
