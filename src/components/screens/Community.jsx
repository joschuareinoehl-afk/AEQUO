import React, { useState, useMemo } from "react";
import Icon from "../ui/Icon.jsx";
import TopBar from "../ui/TopBar.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { EVENTS, COMMUNITIES, MEMBERS } from "../../data/mockData.js";
import { buildUserContext, getCommunityHighlight } from "../../lib/ai/index.js";

function avatarStyle(m) {
  return { background: `linear-gradient(135deg, hsl(${m.hue[0]},55%,42%), hsl(${m.hue[1]},50%,32%))` };
}

function EventCard({ e, dispatch, joined }) {
  const community = COMMUNITIES.find((c) => c.id === e.communityId);
  const attendees = e.attendeeIds.map((id) => MEMBERS.find((m) => m.id === id)).filter(Boolean);
  const isChallenge = e.type === "challenge";

  return (
    <div className={"event-card" + (isChallenge ? " challenge" : "")}>
      <div className="event-top">
        <div>
          <div className="event-day">{isChallenge ? e.duration : `${e.day} · ${e.time}`}</div>
          <div className="event-name">{e.name}</div>
        </div>
        {community && <span className="eyebrow">{community.name}</span>}
      </div>
      <div className="event-location">{e.location}</div>
      <div className="event-desc">{e.description}</div>
      <div className="event-attendees-row">
        <div className="event-attendees">
          {attendees.slice(0, 4).map((m) => (
            <div
              key={m.id}
              className="mini-avatar"
              style={avatarStyle(m)}
              title={`View ${m.name}'s profile`}
              onClick={(ev) => {
                ev.stopPropagation();
                dispatch({ type: "open-member", id: m.id });
              }}
            >
              {m.initial}
            </div>
          ))}
          <span className="event-attendees-label">{attendees.length} going</span>
        </div>
      </div>
      <button
        className={"btn btn-sm " + (joined ? "btn-outline on" : "btn-gold")}
        onClick={() => dispatch({ type: "join-event", id: e.id })}
      >
        {joined ? <>Leave</> : <>Join</>}
      </button>
    </div>
  );
}

function CommunityGroupCard({ c, expanded, onToggle, dispatch, joinedEvents }) {
  const events = EVENTS.filter((e) => e.communityId === c.id);
  const memberCount = MEMBERS.filter((m) => m.communities.includes(c.name)).length;

  return (
    <div className="community-card" onClick={onToggle}>
      <div className="community-card-top">
        <div>
          <div className="community-name">{c.name}</div>
          <div className="community-desc">{c.description}</div>
        </div>
        <span className="community-count">{memberCount} members</span>
      </div>
      {expanded && (
        <div className="community-members" onClick={(e) => e.stopPropagation()}>
          {events.length === 0 ? (
            <div className="connect-empty">No upcoming activities in this community yet.</div>
          ) : (
            events.map((e) => <EventCard key={e.id} e={e} dispatch={dispatch} joined={joinedEvents[e.id]} />)
          )}
        </div>
      )}
    </div>
  );
}

const SEGMENTS = [
  { key: "forYou", label: "For You" },
  { key: "communities", label: "Communities" },
  { key: "challenges", label: "Challenges" },
];

export default function Community() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const [segment, setSegment] = useState("forYou");
  const [communityFilter, setCommunityFilter] = useState("All");
  const [expandedCommunity, setExpandedCommunity] = useState(null);

  const context = useMemo(() => buildUserContext(state), [state]);
  const highlight = useMemo(() => getCommunityHighlight(context), [context]);

  const events = EVENTS.filter((e) => e.type === "event");
  const challenges = EVENTS.filter((e) => e.type === "challenge");
  const upcoming = EVENTS.filter((e) => state.joinedEvents[e.id]);

  const eventCommunities = COMMUNITIES.filter((c) => events.some((e) => e.communityId === c.id));
  const filteredEvents = communityFilter === "All" ? events : events.filter((e) => {
    const c = COMMUNITIES.find((x) => x.id === e.communityId);
    return c?.name === communityFilter;
  });

  return (
    <div className="screen scroll community">
      <TopBar title="Community" />
      <div style={{ padding: "0 22px" }}>
        <div className="connect-subnav">
          {SEGMENTS.map((s) => (
            <button key={s.key} className={segment === s.key ? "on" : ""} onClick={() => setSegment(s.key)}>
              {s.label}
            </button>
          ))}
        </div>

        {segment === "forYou" && (
          <>
            <div className="card" style={{ borderColor: "var(--sage)", background: "rgba(61,143,166,.07)", marginBottom: 18 }}>
              <p style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: "var(--sage-soft)", lineHeight: 1.55 }}>
                <Icon name="spark" color="var(--sage)" size={13} /> {highlight.headline} {highlight.detail}
              </p>
            </div>

            {upcoming.length > 0 && (
              <>
                <div className="section-label">Your Upcoming Activities</div>
                {upcoming.map((e) => <EventCard key={e.id} e={e} dispatch={dispatch} joined={true} />)}
                <div style={{ height: 6 }} />
              </>
            )}

            <div className="section-label" style={{ marginTop: upcoming.length ? 8 : 0 }}>All Events</div>
            <div className="community-filter-row">
              <button className={"chip" + (communityFilter === "All" ? " on" : "")} onClick={() => setCommunityFilter("All")}>All</button>
              {eventCommunities.map((c) => (
                <button key={c.id} className={"chip" + (communityFilter === c.name ? " on" : "")} onClick={() => setCommunityFilter(c.name)}>
                  {c.name}
                </button>
              ))}
            </div>
            {filteredEvents.map((e) => (
              <EventCard key={e.id} e={e} dispatch={dispatch} joined={!!state.joinedEvents[e.id]} />
            ))}
          </>
        )}

        {segment === "communities" && (
          <>
            <div className="section-label">Discover Communities</div>
            <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12.5, color: "var(--muted)", marginBottom: 14, lineHeight: 1.55 }}>
              Groups organized around a shared interest — tap one to see its upcoming activities.
            </p>
            {COMMUNITIES.map((c) => (
              <CommunityGroupCard
                key={c.id}
                c={c}
                dispatch={dispatch}
                joinedEvents={state.joinedEvents}
                expanded={expandedCommunity === c.id}
                onToggle={() => setExpandedCommunity(expandedCommunity === c.id ? null : c.id)}
              />
            ))}
          </>
        )}

        {segment === "challenges" && (
          <>
            <div className="section-label">Challenges</div>
            <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12.5, color: "var(--muted)", marginBottom: 14, lineHeight: 1.55 }}>
              Longer-running, community-paced — you're not doing these alone.
            </p>
            {challenges.map((e) => (
              <EventCard key={e.id} e={e} dispatch={dispatch} joined={!!state.joinedEvents[e.id]} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
