import { saveAccount, findAccount, getSessionEmail, clearSession } from "./storage.js";
import { isValidEmail } from "../user/model.js";

/**
 * The public auth API the app calls. Every function here is written the
 * way it would look against a real backend — same names, same shapes —
 * so replacing the body (not the call sites) is the whole migration. See
 * the README for the concrete backend this stands in for.
 */

/** Called once onboarding finishes — the simulated "create account" step. */
export function register(privateProfile) {
  if (!isValidEmail(privateProfile.email)) {
    return { ok: false, error: "Enter a valid email to create your account." };
  }
  saveAccount({ ...privateProfile, createdAt: privateProfile.createdAt || new Date().toISOString() });
  return { ok: true, profile: privateProfile };
}

/** Looks up a previously "registered" local account by email. */
export function login(email) {
  if (!isValidEmail(email)) {
    return { ok: false, error: "Enter a valid email." };
  }
  const found = findAccount(email);
  if (!found) {
    return { ok: false, error: "No account found for that email on this device. Try creating one instead." };
  }
  saveAccount(found); // refreshes the session pointer
  return { ok: true, profile: found };
}

export function logout() {
  clearSession();
}

/** Called once on app start — resumes a session left over from last time. */
export function restoreSession() {
  const email = getSessionEmail();
  if (!email) return null;
  return findAccount(email);
}
