/**
 * Booking creation — currently a pure, local, synchronous simulation. No
 * payment is collected anywhere in this module or anything that calls it;
 * every offer price shown in the UI is informational only at this stage.
 *
 * This is deliberately the one place a real booking + payment integration
 * plugs in later, matching the same seam pattern used elsewhere (see
 * lib/ai/engine.js's askAI, lib/wearable/index.js's getReading). A real
 * version would look roughly like:
 *
 *   export async function createBooking({ partnerId, offerName, timeSlot }) {
 *     // 1) Create a pending booking server-side (POST /api/bookings) —
 *     //    this is the `bookings` table from the database schema
 *     //    (status: 'requested', source: 'discover').
 *     const booking = await api.post("/bookings", { partnerId, offerName, timeSlot });
 *
 *     // 2) If the offer has a price, collect payment before confirming —
 *     //    e.g. a Stripe PaymentIntent, confirmed client-side with
 *     //    Stripe Elements, never handling card details directly.
 *     if (booking.requiresPayment) {
 *       await confirmStripePayment(booking.paymentIntentClientSecret);
 *     }
 *
 *     // 3) Mark the booking confirmed (status: 'confirmed') once payment
 *     //    (if any) clears, via a webhook-driven update or a follow-up call.
 *     return await api.patch(`/bookings/${booking.id}`, { status: "confirmed" });
 *   }
 *
 * — async, calls a real backend, handles payment as a distinct step with
 * its own failure mode. The shape returned below is designed to match
 * what that function would eventually return, so the booking sheet and
 * confirmation screen don't need to change when this becomes real.
 */
export function createBooking({ partnerId, partnerName, offerName, price, timeSlot }) {
  return {
    id: `${partnerId}-${Date.now()}`,
    partnerId,
    partnerName,
    offerName,
    price,
    timeSlot,
    status: "confirmed", // a real version would start "requested" and flip once payment clears
    createdAt: new Date().toISOString(),
  };
}

/** Time slots offered for booking — simulated, not read from any partner's
 * real calendar. A real integration would fetch actual availability per
 * partner and offer here instead of this fixed list. */
export const SIMULATED_TIME_SLOTS = ["Today, 5:00 PM", "Today, 7:00 PM", "Tomorrow, 9:00 AM", "Tomorrow, 6:00 PM"];
