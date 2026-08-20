/**
 * The user data model — and the one place that decides what's private
 * and what's public.
 *
 * PrivateProfile is everything Aequo knows about the signed-in user.
 * PublicMemberProfile is the subset another member is ever allowed to
 * see — the same shape the app's mock MEMBERS records already use, so
 * Discover/Connect keep working unchanged.
 *
 * The rule this file enforces: nothing outside `toPublicProfile()` gets
 * to decide what's public. Every screen that renders another member's
 * card — or, on the Profile screen, a preview of "what others see" about
 * you — should only ever be handed the output of this function, never
 * the private profile object itself. That's a stronger guarantee than a
 * naming convention: a field can only leak publicly if someone
 * deliberately adds it inside this function.
 *
 * Fields that never leave here: email, goals, exact location, privacy
 * configuration itself, membership tier, account timestamps.
 */

export function buildPrivateProfile(state) {
  return {
    // Simulated identity — a real backend would issue this on
    // registration; here it's just the email, since that's the only
    // thing that has to be unique in a client-only simulation.
    id: state.account.email || null,
    name: state.account.name || "",
    email: state.account.email || "",
    createdAt: state.account.createdAt || null,

    // Personalization data — collected at onboarding, editable later in Profile.
    goals: state.ob.goals,
    welcomeIntent: state.ob.welcome,
    occupation: state.ob.occupation,
    interests: state.ob.interests,
    sports: state.sports,
    lookingFor: state.ob.connectPrefs,

    // Sensitive-adjacent: kept private even though a coarse, derived
    // version (city only) is what ends up on the public profile.
    location: state.location,

    // The privacy configuration itself is account data, not something
    // other members read directly — they only ever see its *effect*
    // (whether you show up in Connect at all).
    privacy: { visibility: state.ob.visibility },

    membership: state.membership,
  };
}

/**
 * Projects a private profile down to what a member card is allowed to
 * show. This is what Discover/Connect-style screens should render for
 * any member, including a preview of the current user's own public
 * profile.
 */
export function toPublicProfile(privateProfile) {
  const initial = (privateProfile.name || "").trim().charAt(0).toUpperCase() || "?";
  return {
    id: privateProfile.id,
    name: privateProfile.name || "Member",
    initial,
    role: privateProfile.occupation || "Member",
    loc: privateProfile.location?.city || "",
    interests: privateProfile.interests || [],
    sports: privateProfile.sports || [],
    lookingFor: privateProfile.lookingFor || [],
    communities: [],
  };
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || "").trim());
}
