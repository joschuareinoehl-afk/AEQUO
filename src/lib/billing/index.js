/**
 * Membership tier selection — currently synchronous and local. No
 * payment is collected anywhere in this module or by anything that
 * calls it; selecting a tier just updates `state.membership` directly.
 *
 * This is the one seam a real payment system plugs into later, matching
 * the same pattern as lib/booking/index.js and lib/ai/engine.js. A real
 * version would look roughly like:
 *
 *   export async function startCheckout(tierKey) {
 *     // 1) Ask the backend to create a checkout session for this tier —
 *     //    this is the `user_memberships` table from the database
 *     //    schema, status starting 'pending' until payment confirms.
 *     const session = await api.post("/billing/checkout-session", { tierKey });
 *
 *     // 2) Hand off to Stripe Checkout (hosted) or Stripe Elements
 *     //    (in-app) — Aequo never touches raw card details either way.
 *     window.location.href = session.checkoutUrl;
 *
 *     // 3) On return, a webhook (`checkout.session.completed`) is what
 *     //    actually confirms the subscription server-side — the client
 *     //    re-fetches the current membership rather than assuming
 *     //    success from the redirect alone.
 *   }
 *
 * — async, redirects to a real payment flow, and treats "the user is now
 * on this tier" as something the server confirms, not something the
 * client sets optimistically. Downgrading/cancelling would follow the
 * same shape via the Stripe customer portal.
 *
 * For now, `selectTier` is a same-shape stand-in: it does nothing but
 * hand back the tier key for the reducer to apply directly.
 */
export function selectTier(tierKey) {
  return tierKey;
}
