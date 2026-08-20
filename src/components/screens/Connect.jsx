import React, { useState, useMemo } from "react";
import Icon from "../ui/Icon.jsx";
import TopBar from "../ui/TopBar.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import { TagBlock } from "../ui/TagRow.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { MEMBERS, COMMUNITIES } from "../../data/mockData.js";
import { buildUserContext, explainMatch } from "../../lib/ai/index.js";

function avatarStyle(m) {
  return { background: `linear-gradient(135deg, hsl(${m.hue[0]},55%,42%), hsl(${m.hue[1]},50%,32%))` };
}

/**
 * The core card for Here / Nearby / Recommended. Always three explicit
 * actions — Connect, Say Hi, View Profile — never just a bare row, so a
 * member never has to open a full profile just to say hello.
 */
function MemberCard({ m, context, presenceLabel }) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const sent = state.sentConnections[m.id];
  const { score, reason } = useMemo(() => explainMatch(context, m), [context, m]);

  const openProfile = () => dispatch({ type: "open-member", id: m.id });
  const connect = () => dispatch({ type: "send-connection", id: m.id });

  return (
    <div className="member-card">
      <div className="member-card-top" onClick={openProfile}>
        <div className="m-avatar" style={avatarStyle(m)}>{m.initial}</div>
        <div className="member-card-info">
          <div className="member-card-name-row">
            <div>
              <div className="m-name">{m.name}</div>
              <div className="m-role">{m.role}</div>
            </div>
            <span className="match-badge">{score}% Lifestyle Match</span>
          </div>
          {presenceLabel && (
            <div className="member-card-presence"><span className="dot" />{presenceLabel}</div>
          )}
          <p className="member-card-reason">{reason}</p>
        </div>
      </div>
      <div className="member-card-actions">
        <button className={"btn btn-gold btn-sm" + (sent ? "" : "")} disabled={sent} onClick={connect}>
          {sent ? "Sent ✓" : "Connect"}
        </button>
        <button className="btn btn-outline btn-sm" disabled={sent} onClick={connect}>
          {sent ? "Sent ✓" : "Say Hi"}
        </button>
        <button className="btn btn-outline btn-sm" onClick={openProfile}>
          View Profile
        </button>
      </div>
    </div>
  );
}

function CommunityCard({ c, members, expanded, onToggle, context }) {
  const communityMembers = members.filter((m) => m.communities.includes(c.name));
  return (
    <div className="community-card" onClick={onToggle}>
      <div className="community-card-top">
        <div>
          <div className="community-name">{c.name}</div>
          <div className="community-desc">{c.description}</div>
        </div>
        <span className="community-count">{communityMembers.length} members</span>
      </div>
      <div className="community-avatars">
        {communityMembers.slice(0, 5).map((m) => (
          <div key={m.id} className="mini-avatar" style={avatarStyle(m)}>{m.initial}</div>
        ))}
      </div>
      {expanded && (
        <div className="community-members" onClick={(e) => e.stopPropagation()}>
          {communityMembers.map((m) => (
            <MemberCard m={m} key={m.id} context={context} presenceLabel={presenceLabelFor(m)} />
          ))}
        </div>
      )}
    </div>
  );
}

function presenceLabelFor(m) {
  if (m.presence === "here") return "In this location";
  if (m.presence === "nearby") return "In your area";
  return null;
}

const SEGMENTS = [
  { key: "here", label: "Here" },
  { key: "nearby", label: "Nearby" },
  { key: "recommended", label: "Recommended" },
  { key: "communities", label: "Communities" },
];

export default function Connect() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const [segment, setSegment] = useState("here");
  const [expandedCommunity, setExpandedCommunity] = useState(null);

  const context = useMemo(() => buildUserContext(state), [state]);

  const here = MEMBERS.filter((m) => m.presence === "here");
  const nearby = MEMBERS.filter((m) => m.presence === "nearby");
  const recommended = useMemo(() => {
    return MEMBERS
      .filter((m) => m.presence !== "here" && m.presence !== "nearby")
      .map((m) => ({ m, score: explainMatch(context, m).score }))
      .sort((a, b) => b.score - a.score)
      .map((x) => x.m);
  }, [context]);

  return (
    <div className="screen scroll connect">
      <TopBar title="Connect" />
      <div style={{ padding: "0 22px" }}>
        <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12.5, color: "var(--muted)", marginBottom: 16, lineHeight: 1.55 }}>
          Training partners, friends, and people worth knowing — never exact location, only what you choose to share.
        </p>

        <div className="connect-subnav">
          {SEGMENTS.map((s) => (
            <button key={s.key} className={segment === s.key ? "on" : ""} onClick={() => setSegment(s.key)}>
              {s.label}
            </button>
          ))}
        </div>

        {segment === "here" && (
          <>
            <div className="venue-banner">
              <span className="lbl">You are at</span>
              <h3>Ironline Performance</h3>
            </div>
            {here.length === 0 ? (
              <div className="connect-empty">No members are visible at this location right now.</div>
            ) : (
              here.map((m) => <MemberCard m={m} key={m.id} context={context} presenceLabel="In this location" />)
            )}
          </>
        )}

        {segment === "nearby" && (
          <>
            <div className="section-label">Members in your area</div>
            {nearby.length === 0 ? (
              <div className="connect-empty">No members are visible nearby right now.</div>
            ) : (
              nearby.map((m) => <MemberCard m={m} key={m.id} context={context} presenceLabel="In your area" />)
            )}
          </>
        )}

        {segment === "recommended" && (
          <>
            <div className="section-label">Recommended for you</div>
            {recommended.map((m) => <MemberCard m={m} key={m.id} context={context} />)}
          </>
        )}

        {segment === "communities" && (
          <>
            <div className="section-label">Member groups</div>
            <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12.5, color: "var(--muted)", marginBottom: 14, lineHeight: 1.55 }}>
              Communities organized around shared interests — separate from the events in the Community tab below.
            </p>
            {COMMUNITIES.map((c) => (
              <CommunityCard
                key={c.id}
                c={c}
                members={MEMBERS}
                context={context}
                expanded={expandedCommunity === c.id}
                onToggle={() => setExpandedCommunity(expandedCommunity === c.id ? null : c.id)}
              />
            ))}
          </>
        )}

        <div style={{ marginTop: 20, textAlign: "center" }}>
          <span className="link-btn" style={{ cursor: "pointer" }} onClick={() => dispatch({ type: "set-tab", key: "profile" })}>
            <Icon name="lock" color="var(--sage)" size={13} /> Manage who can see you
          </span>
        </div>
      </div>
    </div>
  );
}

export function MemberProfile() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const m = MEMBERS.find((x) => x.id === state.activeMember);
  const sent = state.sentConnections[state.activeMember];
  const context = useMemo(() => buildUserContext(state), [state]);
  const match = useMemo(() => (m ? explainMatch(context, m) : null), [context, m]);

  if (!m) return <EmptyState message="Member not found" />;

  return (
    <div className="screen scroll profile-detail">
      <TopBar back />
      <div className="pd-hero">
        <div className="pd-avatar" style={avatarStyle(m)}>{m.initial}</div>
        <div className="pd-name">{m.name}</div>
        <div className="pd-role">{m.role}</div>
        <div className="pd-loc">{m.loc}</div>
        {presenceLabelFor(m) && (
          <div className="member-card-presence" style={{ marginTop: 8 }}><span className="dot" />{presenceLabelFor(m)}</div>
        )}
      </div>
      <div style={{ padding: "0 4px" }}>
        {m.bio && (
          <p style={{ fontFamily: "Inter, sans-serif", fontSize: 13.5, color: "var(--text)", lineHeight: 1.6, margin: "0 0 18px", textAlign: "center" }}>
            {m.bio}
          </p>
        )}

        <div className="reason-card">
          <p>
            <Icon name="spark" color="var(--sage)" size={13} />{" "}
            <b style={{ color: "var(--sage-soft)" }}>{match.score}% Lifestyle Match —</b> {match.reason}
          </p>
        </div>

        <TagBlock label="Interests" items={m.interests} />
        <TagBlock label="Sports" items={m.sports} />
        <TagBlock label="Goals" items={m.goals} />
        <TagBlock label="Communities" items={m.communities} />
        <TagBlock label="Looking For" items={m.lookingFor} />

        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <button className="btn btn-gold btn-block" disabled={sent} onClick={() => dispatch({ type: "send-connection", id: m.id })}>
            {sent ? "Sent ✓" : "Connect"}
          </button>
          <button
            className={"btn btn-outline btn-block" + (sent ? " on" : "")}
            disabled={sent}
            onClick={() => dispatch({ type: "send-connection", id: m.id })}
          >
            {sent ? "Sent ✓" : "Say Hi"}
          </button>
        </div>
      </div>
    </div>
  );
}
