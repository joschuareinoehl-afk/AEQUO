import React from "react";
import Icon from "../ui/Icon.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { OB_STEPS, obCanNext } from "../../lib/onboarding.js";
import { INTERESTS, GOALS, OCCUPATIONS, CONNECT_PREFS, WELCOME_OPTS, VISIBILITY_LEVELS } from "../../data/mockData.js";

function Progress({ obStep }) {
  return (
    <div className="ob-progress">
      {OB_STEPS.map((s, i) => (
        <span key={s} className={i <= obStep ? "done" : ""} />
      ))}
    </div>
  );
}

function StepShell({ obStep, title, sub, children, canNext, onNext, single }) {
  return (
    <div className="screen ob">
      <Progress obStep={obStep} />
      <h1>{title}</h1>
      <p className="ob-sub">{sub}</p>
      <div className={"ob-grid" + (single ? " single" : "")}>{children}</div>
      <button className="btn btn-gold btn-block" disabled={!canNext} onClick={onNext} style={{ marginTop: 18 }}>
        Continue <Icon name="arrow" size={16} />
      </button>
    </div>
  );
}

export default function Onboarding() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const step = OB_STEPS[state.obStep];
  const canNext = obCanNext(step, state);

  const toggle = (group, key) => dispatch({ type: "ob-toggle", group, key });
  const select = (group, key) => dispatch({ type: "ob-select", group, key });
  const next = () => canNext && dispatch({ type: "ob-next" });

  if (step === "account") {
    return (
      <div className="screen ob">
        <Progress obStep={state.obStep} />
        <h1>Create your account</h1>
        <p className="ob-sub">This is what makes Aequo yours — your recommendations, your connections, your privacy settings.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            className="input"
            type="text"
            placeholder="Your name"
            value={state.account.name}
            onChange={(e) => dispatch({ type: "account-field", group: "name", value: e.target.value })}
          />
          <input
            className="input"
            type="email"
            placeholder="Email address"
            value={state.account.email}
            onChange={(e) => dispatch({ type: "account-field", group: "email", value: e.target.value })}
          />
        </div>
        <div style={{ flex: 1 }} />
        <button className="btn btn-gold btn-block" disabled={!canNext} onClick={next}>
          Continue <Icon name="arrow" size={16} />
        </button>
      </div>
    );
  }

  if (step === "welcome") {
    return (
      <StepShell obStep={state.obStep} title="What brings you here?" sub="Choose what matters most right now — you can explore everything either way." canNext={canNext} onNext={next}>
        {WELCOME_OPTS.map((o) => {
          const on = state.ob.welcome.includes(o.k);
          return (
            <button key={o.k} className={"tile" + (on ? " on" : "")} style={{ textAlign: "left" }} onClick={() => toggle("welcome", o.k)}>
              <span className="ob-tile-emoji" style={{ fontFamily: "IBM Plex Mono, monospace", color: "var(--gold-soft)" }}>{o.e}</span>
              <span className="ob-tile-label">{o.l}</span>
            </button>
          );
        })}
      </StepShell>
    );
  }

  if (step === "interests") {
    return (
      <StepShell obStep={state.obStep} title="What are you into?" sub="Pick as many as you like." canNext={canNext} onNext={next}>
        {INTERESTS.map((t) => {
          const on = state.ob.interests.includes(t);
          return (
            <button key={t} className={"tile" + (on ? " on" : "")} style={{ textAlign: "left" }} onClick={() => toggle("interests", t)}>
              <span className="ob-tile-label">{t}</span>
            </button>
          );
        })}
      </StepShell>
    );
  }

  if (step === "goals") {
    return (
      <StepShell obStep={state.obStep} title="What are your goals?" sub="We'll use this to shape your AI recommendations. This stays private — it's never shown on your public profile." canNext={canNext} onNext={next}>
        {GOALS.map((t) => {
          const on = state.ob.goals.includes(t);
          return (
            <button key={t} className={"tile" + (on ? " on" : "")} style={{ textAlign: "left" }} onClick={() => toggle("goals", t)}>
              <span className="ob-tile-label">{t}</span>
            </button>
          );
        })}
      </StepShell>
    );
  }

  if (step === "occupation") {
    return (
      <StepShell obStep={state.obStep} title="What do you do?" sub="Helps us find people worth meeting." canNext={canNext} onNext={next} single>
        {OCCUPATIONS.map((t) => {
          const on = state.ob.occupation === t;
          return (
            <button key={t} className={"tile" + (on ? " on" : "")} style={{ textAlign: "left" }} onClick={() => select("occupation", t)}>
              <span className="ob-tile-label">{t}</span>
            </button>
          );
        })}
      </StepShell>
    );
  }

  if (step === "connectPrefs") {
    return (
      <StepShell obStep={state.obStep} title="Who would you like to meet?" sub="This shapes who Connect introduces you to." canNext={canNext} onNext={next}>
        {CONNECT_PREFS.map((t) => {
          const on = state.ob.connectPrefs.includes(t);
          return (
            <button key={t} className={"tile" + (on ? " on" : "")} style={{ textAlign: "left" }} onClick={() => toggle("connectPrefs", t)}>
              <span className="ob-tile-label">{t}</span>
            </button>
          );
        })}
      </StepShell>
    );
  }

  // step === "visibility"
  return (
    <div className="screen ob">
      <Progress obStep={state.obStep} />
      <h1>Your privacy, your choice</h1>
      <p className="ob-sub">
        You can change this anytime in Profile. We never show your exact location — only whether you're nearby or at a venue.
      </p>
      {VISIBILITY_LEVELS.map((v) => {
        const on = state.ob.visibility === v.key;
        return (
          <div key={v.key} className={"visibility-opt" + (on ? " on" : "")} onClick={() => dispatch({ type: "ob-visibility", key: v.key })}>
            <div className="vt">{v.t}</div>
            <div className="vs">{v.s}</div>
          </div>
        );
      })}
      <div style={{ flex: 1 }} />
      <button className="btn btn-gold btn-block" onClick={() => dispatch({ type: "ob-finish" })}>
        Enter Aequo <Icon name="arrow" size={16} />
      </button>
    </div>
  );
}
