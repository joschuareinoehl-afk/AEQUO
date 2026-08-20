import React, { useMemo } from "react";
import Icon from "../ui/Icon.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { PRESETS } from "../../data/mockData.js";
import { buildUserContext } from "../../lib/ai/index.js";
import { explainTrainingReadiness } from "../../lib/ai/reasoning.js";

function PresetRow({ group, opts, current, dispatch }) {
  return (
    <div className="preset-row">
      {Object.keys(opts).map((k) => (
        <button
          key={k}
          className={"btn btn-outline btn-sm" + (current === k ? " on" : "")}
          onClick={() => dispatch({ type: "set-wearable", group, key: k })}
        >
          {opts[k].label}
        </button>
      ))}
    </div>
  );
}

function BandStat({ v, l }) {
  return (
    <div className="band-stat">
      <div className="v">{v}</div>
      <div className="l">{l}</div>
    </div>
  );
}

export default function WearableSheet() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const s = state.wearable;
  const close = () => dispatch({ type: "close-wearable" });

  const context = useMemo(() => buildUserContext(state), [state]);

  return (
    <div className="sheet-overlay" onClick={close}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <h2 style={{ fontSize: 19 }}>My Aequo Band</h2>
          <span className="sim-tag"><Icon name="watch" size={11} /> Simulated — no device connected</span>
        </div>
        <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12.5, color: "var(--muted)", margin: "8px 0 16px" }}>
          This previews how the AI responds to real band data. Adjust the readings below.
        </p>

        <div className="band-stat-grid">
          <BandStat v={context.heartRate + " bpm"} l="Heart Rate" />
          <BandStat v={context.restingHeartRate + " bpm"} l="Resting HR" />
          <BandStat v={context.hrv + " ms"} l="HRV" />
          <BandStat v={context.sleep.duration} l={"Sleep — " + context.sleep.label} />
          <BandStat v={context.recovery.score + "%"} l={"Recovery — " + context.recovery.label} />
          <BandStat v={context.stress.score + "%"} l={"Stress — " + context.stress.label} />
          <BandStat v={context.steps.toLocaleString()} l="Activity — Steps" />
          <BandStat v={context.trainingLoad} l="Training Load" />
        </div>

        <div className="band-interpretation">
          <div className="band-interpretation-lbl"><Icon name="spark" color="var(--gold)" size={13} /> What this means</div>
          <p>{explainTrainingReadiness(context)}</p>
        </div>

        <div className="section-label">Sleep</div>
        <PresetRow group="sleep" opts={PRESETS.sleep} current={s.sleep} dispatch={dispatch} />
        <div className="section-label">Recovery</div>
        <PresetRow group="recovery" opts={PRESETS.recovery} current={s.recovery} dispatch={dispatch} />
        <div className="section-label">Stress</div>
        <PresetRow group="stress" opts={PRESETS.stress} current={s.stress} dispatch={dispatch} />

        <button className="btn btn-gold btn-block" style={{ marginTop: 8 }} onClick={close}>Done</button>
      </div>
    </div>
  );
}
