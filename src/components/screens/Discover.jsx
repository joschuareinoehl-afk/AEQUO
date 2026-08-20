import React, { useMemo } from "react";
import Icon from "../ui/Icon.jsx";
import TopBar from "../ui/TopBar.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { PARTNERS, DISCOVER_CATS, EVENTS } from "../../data/mockData.js";
import { buildUserContext, getPartnerHighlight } from "../../lib/ai/index.js";

function isBooked(state, partnerId) {
  return state.bookings.some((b) => b.partnerId === partnerId);
}

function PartnerCardBase({ p }) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const booked = isBooked(state, p.id);

  const openProfile = () => {
    dispatch({ type: "map-select", id: p.id });
    dispatch({ type: "push-screen", key: "partner" });
  };

  return (
    <div className="partner-card">
      <div
        className="partner-photo"
        style={{ background: `linear-gradient(135deg, hsl(${p.hue[0]},38%,22%), hsl(${p.hue[1]},30%,14%))`, cursor: "pointer" }}
        onClick={openProfile}
      >
        <span className="cat-badge">{p.cat}</span>
      </div>
      <div className="partner-body">
        <div className="partner-top" style={{ cursor: "pointer" }} onClick={openProfile}>
          <span className="partner-name">{p.name}</span>
          <span className="partner-rating"><Icon name="star" color="var(--gold-soft)" size={11} /> {p.rating}</span>
        </div>
        <div className="partner-meta">{p.location} · {p.dist} away</div>
        <div className="partner-desc">{p.desc}</div>
        <div className="partner-benefit"><Icon name="spark" color="var(--sage)" size={13} /> {p.benefit}</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-outline btn-sm" onClick={openProfile}>
            View Profile
          </button>
          <button
            className={"btn btn-sm " + (booked ? "btn-outline on" : "btn-gold")}
            onClick={() => dispatch({ type: "open-booking", id: p.id })}
          >
            {booked ? <>Booked <Icon name="check" color="var(--sage)" size={13} /></> : "Book"}
          </button>
        </div>
      </div>
    </div>
  );
}
// Partner cards are rendered in lists of up to 11 — memoize so booking one
// partner doesn't re-render the description/rating markup of the others.
export const PartnerCard = React.memo(PartnerCardBase);

function CategoryFilter() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  return (
    <div className="filter-row">
      {DISCOVER_CATS.map((c) => (
        <button
          key={c}
          className={"chip" + (state.discoverFilter === c ? " on" : "")}
          onClick={() => dispatch({ type: "discover-filter", key: c })}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

function ViewToggle() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  return (
    <div className="view-toggle">
      <button
        className={state.discoverView === "list" ? "on" : ""}
        onClick={() => dispatch({ type: "discover-view", key: "list" })}
      >
        <Icon name="list" size={13} />
      </button>
      <button
        className={state.discoverView === "map" ? "on" : ""}
        onClick={() => dispatch({ type: "discover-view", key: "map" })}
      >
        <Icon name="map" size={13} />
      </button>
    </div>
  );
}

function MapView({ filtered }) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const selected = state.activePartner ? PARTNERS.find((p) => p.id === state.activePartner) : null;

  return (
    <div className="screen">
      <div style={{ position: "relative", zIndex: 5, background: "var(--ink)" }}>
        <TopBar title="Discover" />
        <div style={{ padding: "0 22px" }}>
          <CategoryFilter />
          <div style={{ width: "fit-content", marginBottom: 10 }}>
            <ViewToggle />
          </div>
        </div>
      </div>
      <div className="map-wrap" style={{ flex: 1 }}>
        <div className="map-grid-lines" />
        <div className="map-me" style={{ top: "50%", left: "50%" }} />
        {filtered.map((p) => (
          <div
            key={p.id}
            className="map-pin"
            style={{ top: p.lat + "%", left: p.lng + "%" }}
            onClick={() => dispatch({ type: "map-select", id: p.id })}
          >
            <Icon name="pin" color="#FFFFFF" size={15} />
          </div>
        ))}
        {selected && (
          <div className="map-sheet">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div className="eyebrow">{selected.cat} · {selected.dist}</div>
                <h3 style={{ fontSize: 17, margin: "4px 0 6px" }}>{selected.name}</h3>
              </div>
              <span className="partner-rating"><Icon name="star" color="var(--gold-soft)" size={11} /> {selected.rating}</span>
            </div>
            <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12.5, color: "var(--muted)", margin: "6px 0 14px", lineHeight: 1.5 }}>
              {selected.desc}
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-outline btn-block" onClick={() => dispatch({ type: "push-screen", key: "partner" })}>
                View Profile
              </button>
              <button className="btn btn-gold btn-block" onClick={() => dispatch({ type: "open-booking", id: selected.id })}>
                {isBooked(state, selected.id) ? <>Booked <Icon name="check" color="#FFFFFF" size={14} /></> : "Book"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Discover() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const context = useMemo(() => buildUserContext(state), [state]);
  const highlight = useMemo(() => getPartnerHighlight(context), [context]);

  const filtered = useMemo(
    () => (state.discoverFilter === "All" ? PARTNERS : PARTNERS.filter((p) => p.cat === state.discoverFilter)),
    [state.discoverFilter]
  );

  if (state.discoverView === "map") return <MapView filtered={filtered} />;

  return (
    <div className="screen scroll discover">
      <TopBar title="Discover" />
      <div style={{ padding: "0 22px" }}>
        <div className="card" style={{ borderColor: "var(--gold)", marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6 }}>
            <Icon name="spark" color="var(--gold-soft)" size={14} />
            <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 10.5, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--gold-soft)" }}>
              AI Pick
            </span>
          </div>
          <h3 style={{ fontSize: 16.5, marginBottom: 5 }}>{highlight.headline}</h3>
          <p style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: "var(--muted)", marginBottom: 12, lineHeight: 1.55 }}>{highlight.detail}</p>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => dispatch({ type: "discover-filter", key: highlight.category })}
          >
            View {highlight.category}
          </button>
        </div>
      </div>
      <div className="discover-head" style={{ padding: "0 22px" }}>
        <span className="eyebrow">{filtered.length} partners nearby</span>
        <ViewToggle />
      </div>
      <div style={{ padding: "0 22px" }}>
        <CategoryFilter />
      </div>
      <div style={{ padding: "0 22px" }}>
        {filtered.map((p) => (
          <PartnerCard p={p} key={p.id} />
        ))}
      </div>
    </div>
  );
}

export function PartnerProfile() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const p = PARTNERS.find((x) => x.id === state.activePartner);
  const booked = p ? isBooked(state, p.id) : false;

  if (!p) return <EmptyState message="Partner not found" icon="pin" />;

  const partnerEvents = EVENTS.filter((e) => e.location === p.name);

  return (
    <div className="screen scroll profile-detail">
      <TopBar back />
      <div style={{ padding: "0 22px" }}>
        <div
          className="partner-photo"
          style={{ background: `linear-gradient(135deg, hsl(${p.hue[0]},38%,22%), hsl(${p.hue[1]},30%,14%))`, borderRadius: "var(--r-md)", height: 160, marginBottom: 16 }}
        >
          <span className="cat-badge">{p.cat}</span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
          <h1 style={{ fontSize: 23 }}>{p.name}</h1>
          <span className="partner-rating"><Icon name="star" color="var(--gold-soft)" size={13} /> {p.rating}</span>
        </div>
        <div className="partner-meta" style={{ marginBottom: 14 }}>{p.location} · {p.dist} away</div>

        <p style={{ fontFamily: "Inter, sans-serif", fontSize: 13.5, color: "var(--text)", lineHeight: 1.6, marginBottom: 16 }}>{p.desc}</p>

        <div className="reason-card" style={{ borderColor: "var(--gold)", background: "rgba(31,138,114,.07)" }}>
          <p><Icon name="spark" color="var(--gold)" size={13} /> <b style={{ color: "var(--gold-soft)" }}>Member benefit —</b> {p.benefit}</p>
        </div>

        <div className="section-label" style={{ marginTop: 20 }}>Offers</div>
        <div className="card" style={{ padding: "0 18px", marginBottom: 20 }}>
          {p.offers.map((o) => (
            <div className="ingredient-row" key={o.name}>
              <span>{o.name}</span>
              <span>{o.price}</span>
            </div>
          ))}
        </div>

        {partnerEvents.length > 0 && (
          <>
            <div className="section-label">Events Here</div>
            {partnerEvents.map((e) => (
              <div className="event-card" key={e.id}>
                <div className="event-top">
                  <div>
                    <div className="event-day">{e.type === "challenge" ? e.duration : `${e.day} · ${e.time}`}</div>
                    <div className="event-name">{e.name}</div>
                  </div>
                </div>
                <div className="event-desc">{e.description}</div>
                <div className="event-meta">{e.attendeeIds.length} members going</div>
              </div>
            ))}
          </>
        )}

        <button className="btn btn-gold btn-block" style={{ marginTop: 8 }} onClick={() => dispatch({ type: "open-booking", id: p.id })}>
          {booked ? "Book Again" : "Book"}
        </button>
      </div>
    </div>
  );
}
