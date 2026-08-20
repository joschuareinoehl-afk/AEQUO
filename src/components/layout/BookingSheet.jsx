import React, { useState } from "react";
import Icon from "../ui/Icon.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { PARTNERS } from "../../data/mockData.js";
import { SIMULATED_TIME_SLOTS } from "../../lib/booking/index.js";

/**
 * The booking flow: pick an offer, pick a time slot, confirm. No payment
 * is collected anywhere in this component — see lib/booking/index.js for
 * what a real version (with an actual payment step) would look like.
 */
export default function BookingSheet() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const partner = PARTNERS.find((p) => p.id === state.bookingDraft);

  const [offer, setOffer] = useState(null);
  const [slot, setSlot] = useState(null);
  const [confirmed, setConfirmed] = useState(false);

  if (!partner) return null;

  const close = () => {
    dispatch({ type: "close-booking" });
    setOffer(null);
    setSlot(null);
    setConfirmed(false);
  };

  const confirm = () => {
    dispatch({
      type: "confirm-booking",
      value: { partnerId: partner.id, partnerName: partner.name, offerName: offer.name, price: offer.price, timeSlot: slot },
    });
    setConfirmed(true);
  };

  return (
    <div className="sheet-overlay" onClick={close}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />

        {confirmed ? (
          <div style={{ textAlign: "center", padding: "10px 0 4px" }}>
            <div className="state-icon" style={{ margin: "0 auto 16px", background: "rgba(31,138,114,.12)" }}>
              <Icon name="check" color="var(--gold)" size={24} />
            </div>
            <h2 style={{ fontSize: 19, marginBottom: 8 }}>Booked at {partner.name}</h2>
            <p style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: "var(--muted)", marginBottom: 4, lineHeight: 1.55 }}>
              {offer.name} · {slot}
            </p>
            <p style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 10.5, color: "var(--muted)", marginBottom: 22 }}>
              Simulation only — no payment was collected.
            </p>
            <button className="btn btn-gold btn-block" onClick={close}>Done</button>
          </div>
        ) : (
          <>
            <h2 style={{ fontSize: 19, marginBottom: 4 }}>Book {partner.name}</h2>
            <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12.5, color: "var(--muted)", marginBottom: 18 }}>
              This is a simulated booking flow — no payment is collected.
            </p>

            <div className="section-label">Choose an offer</div>
            <div className="card" style={{ padding: "0 18px", marginBottom: 18 }}>
              {partner.offers.map((o) => (
                <div
                  key={o.name}
                  className="ingredient-row"
                  style={{ cursor: "pointer", color: offer?.name === o.name ? "var(--gold-soft)" : "inherit" }}
                  onClick={() => setOffer(o)}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {offer?.name === o.name && <Icon name="check" color="var(--gold)" size={14} />}
                    {o.name}
                  </span>
                  <span>{o.price}</span>
                </div>
              ))}
            </div>

            {offer && (
              <>
                <div className="section-label">Choose a time</div>
                <div className="tagrow" style={{ gap: 8, marginBottom: 20 }}>
                  {SIMULATED_TIME_SLOTS.map((t) => (
                    <span
                      key={t}
                      className="chip"
                      style={slot === t ? { borderColor: "var(--gold)", background: "var(--gold)", color: "#FFFFFF", cursor: "pointer" } : { cursor: "pointer" }}
                      onClick={() => setSlot(t)}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </>
            )}

            <button className="btn btn-gold btn-block" disabled={!offer || !slot} onClick={confirm}>
              Confirm Booking
            </button>
            <button className="btn btn-outline btn-block" style={{ marginTop: 10 }} onClick={close}>
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}
