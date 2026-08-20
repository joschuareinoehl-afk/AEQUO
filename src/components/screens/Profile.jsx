import React, { useMemo } from "react";
import Icon from "../ui/Icon.jsx";
import TopBar from "../ui/TopBar.jsx";
import TagRow from "../ui/TagRow.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { VISIBILITY_LEVELS, SPORTS, LOCATION_RADIUS_OPTIONS, PRESETS, DIETARY_PREFERENCES } from "../../data/mockData.js";
import { buildPrivateProfile, toPublicProfile } from "../../lib/user/model.js";
import { logout as clearAuthSession } from "../../lib/auth/index.js";
import { buildUserContext } from "../../lib/ai/index.js";
import { explainTrainingReadiness } from "../../lib/ai/reasoning.js";

function BandStat({ v, l }) {
  return (
    <div className="band-stat">
      <div className="v">{v}</div>
      <div className="l">{l}</div>
    </div>
  );
}

function PresetChips({ group, opts, current, dispatch }) {
  return (
    <div className="tagrow" style={{ gap: 8, marginBottom: 4 }}>
      {Object.keys(opts).map((k) => {
        const on = current === k;
        return (
          <span
            key={k}
            className="chip"
            style={on ? { borderColor: "var(--gold)", background: "var(--gold)", color: "#FFFFFF", cursor: "pointer" } : { cursor: "pointer" }}
            onClick={() => dispatch({ type: "set-wearable", group, key: k })}
          >
            {opts[k].label}
          </span>
        );
      })}
    </div>
  );
}

export default function Profile() {
  const state = useAppState();
  const dispatch = useAppDispatch();

  const privateProfile = buildPrivateProfile(state);
  const publicProfile = toPublicProfile(privateProfile);
  const context = useMemo(() => buildUserContext(state), [state]);

  const handleLogout = () => {
    clearAuthSession();
    dispatch({ type: "logout" });
  };

  return (
    <div className="screen scroll" style={{ paddingBottom: 120 }}>
      <TopBar title="Profile" avatar={false} />
      <div style={{ padding: "0 22px" }}>
        <div className="pd-hero" style={{ paddingTop: 6 }}>
          <div className="pd-avatar">{publicProfile.initial}</div>
          <div className="pd-name">{privateProfile.name || "You"}</div>
          <div className="pd-role">{privateProfile.occupation || "Member"}</div>
        </div>

        {/* ---- Account (private — only ever shown to the signed-in user) ---- */}
        <div className="section-label">Account</div>
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="settings-row" style={{ borderTop: "none", paddingTop: 0 }}>
            <div>
              <div className="settings-label">Name</div>
              <div className="settings-sub">{privateProfile.name || "—"}</div>
            </div>
          </div>
          <div className="settings-row">
            <div>
              <div className="settings-label">Email</div>
              <div className="settings-sub">{privateProfile.email || "—"}</div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 16, cursor: "pointer" }} onClick={() => dispatch({ type: "push-screen", key: "membership" })}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div className="section-label" style={{ marginBottom: 4 }}>Membership</div>
              <div style={{ fontFamily: "Fraunces, serif", fontWeight: 600, fontSize: 16, textTransform: "capitalize" }}>
                {state.membership}
              </div>
            </div>
            <span className="link-btn">Manage <Icon name="chevron" color="var(--sage)" size={13} /></span>
          </div>
        </div>

        {/* ---- My Aequo Band: simulated wearable data, always live ---- */}
        <div className="section-label" style={{ marginTop: 18 }}>My Aequo Band</div>
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="band-status-row">
            <div>
              <div className="band-status-lbl">Status</div>
              <div className="band-status-val">
                <span className="band-status-dot" />
                <span className="band-status-text">Connected</span>
              </div>
            </div>
            <span className="band-sim-badge">Simulated — no device yet</span>
          </div>

          <div className="band-stat-grid">
            <BandStat v={context.heartRate + " bpm"} l="Heart Rate" />
            <BandStat v={context.restingHeartRate + " bpm"} l="Resting HR" />
            <BandStat v={context.hrv + " ms"} l="HRV" />
            <BandStat v={context.sleep.duration} l="Sleep" />
            <BandStat v={context.recovery.score + "%"} l="Recovery" />
            <BandStat v={context.stress.score + "%"} l="Stress" />
            <BandStat v={context.steps.toLocaleString()} l="Activity" />
            <BandStat v={context.trainingLoad} l="Training Load" />
          </div>

          <div className="band-interpretation">
            <div className="band-interpretation-lbl"><Icon name="spark" color="var(--gold)" size={13} /> What this means</div>
            <p>{explainTrainingReadiness(context)}</p>
          </div>
          <button className="btn btn-outline btn-block" style={{ marginBottom: 18 }} onClick={() => dispatch({ type: "open-ai" })}>
            Ask AI what to do about it
          </button>

          <div className="section-label">Test a sleep state</div>
          <PresetChips group="sleep" opts={PRESETS.sleep} current={state.wearable.sleep} dispatch={dispatch} />
          <div className="section-label" style={{ marginTop: 14 }}>Test a recovery state</div>
          <PresetChips group="recovery" opts={PRESETS.recovery} current={state.wearable.recovery} dispatch={dispatch} />
          <div className="section-label" style={{ marginTop: 14 }}>Test a stress state</div>
          <PresetChips group="stress" opts={PRESETS.stress} current={state.wearable.stress} dispatch={dispatch} />
        </div>

        {/* ---- Sports (public) ---- */}
        <div className="section-label" style={{ marginTop: 18 }}>Sports</div>
        <div className="tagrow" style={{ marginBottom: 18, gap: 8 }}>
          {SPORTS.map((s) => {
            const on = state.sports.includes(s);
            return (
              <span
                key={s}
                className="chip"
                style={on ? { borderColor: "var(--gold)", background: "var(--gold)", color: "#FFFFFF", cursor: "pointer" } : { cursor: "pointer" }}
                onClick={() => dispatch({ type: "toggle-sport", key: s })}
              >
                {s}
              </span>
            );
          })}
        </div>

        {/* ---- Interests (public, read-only here — set at onboarding) ---- */}
        <div className="section-label">Your Interests</div>
        <div style={{ marginBottom: 18 }}>
          <TagRow items={state.ob.interests} emptyLabel="None selected" />
        </div>

        {/* ---- Dietary preference (used to tailor Nutrition recommendations) ---- */}
        <div className="section-label">Dietary Preference</div>
        <div className="tagrow" style={{ marginBottom: 18, gap: 8 }}>
          {DIETARY_PREFERENCES.map((d) => {
            const on = state.dietaryPreference === d.key;
            return (
              <span
                key={d.key}
                className="chip"
                style={on ? { borderColor: "var(--gold)", background: "var(--gold)", color: "#FFFFFF", cursor: "pointer" } : { cursor: "pointer" }}
                onClick={() => dispatch({ type: "set-dietary-preference", key: d.key })}
              >
                {d.label}
              </span>
            );
          })}
        </div>

        {/* ---- Location preferences (private — only a coarse city shows publicly) ---- */}
        <div className="section-label">Location</div>
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="settings-row" style={{ borderTop: "none", paddingTop: 0, marginBottom: 4 }}>
            <div style={{ width: "100%" }}>
              <div className="settings-label" style={{ marginBottom: 8 }}>City</div>
              <input
                className="input"
                type="text"
                value={state.location.city}
                onChange={(e) => dispatch({ type: "set-location", group: "city", value: e.target.value })}
              />
            </div>
          </div>
          <div className="settings-row">
            <div style={{ width: "100%" }}>
              <div className="settings-label" style={{ marginBottom: 8 }}>Discovery radius</div>
              <div className="tagrow" style={{ gap: 8 }}>
                {LOCATION_RADIUS_OPTIONS.map((r) => {
                  const on = state.location.radius === r;
                  return (
                    <span
                      key={r}
                      className="chip"
                      style={on ? { borderColor: "var(--gold)", background: "var(--gold)", color: "#FFFFFF", cursor: "pointer" } : { cursor: "pointer" }}
                      onClick={() => dispatch({ type: "set-location", group: "radius", value: r })}
                    >
                      {r}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ---- Privacy / visibility ---- */}
        <div className="section-label">Connect Visibility</div>
        {VISIBILITY_LEVELS.map((v) => {
          const on = state.ob.visibility === v.key;
          return (
            <div key={v.key} className={"visibility-opt" + (on ? " on" : "")} onClick={() => dispatch({ type: "ob-visibility", key: v.key })}>
              <div className="vt">{v.t}</div>
              <div className="vs">{v.s}</div>
            </div>
          );
        })}

        {/* ---- What others actually see — proves the private/public split live ---- */}
        <div className="section-label" style={{ marginTop: 18 }}>Your Public Profile</div>
        <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12, color: "var(--muted)", marginBottom: 12, lineHeight: 1.55 }}>
          This is exactly what other members see about you in Connect — nothing more. Your goals, email, and exact
          location never appear here.
        </p>
        <div className="member-row" style={{ borderTop: "1px solid var(--line)", paddingTop: 15 }}>
          <div className="m-avatar">{publicProfile.initial}</div>
          <div className="m-info">
            <div className="m-name">{publicProfile.name}</div>
            <div className="m-role">{publicProfile.role}{publicProfile.loc ? ` · ${publicProfile.loc}` : ""}</div>
            <div className="m-tags">
              {[...publicProfile.interests.slice(0, 2), ...publicProfile.sports.slice(0, 1)].join(" · ") || "No public interests yet"}
            </div>
          </div>
        </div>

        <button className="btn btn-outline btn-block" style={{ marginTop: 28, borderColor: "var(--danger)", color: "var(--danger)" }} onClick={handleLogout}>
          Log out
        </button>
      </div>
    </div>
  );
}
