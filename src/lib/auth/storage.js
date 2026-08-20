/**
 * The client-side stand-in for a real backend's user store + session.
 * Everything here is a thin wrapper around localStorage, namespaced so it
 * doesn't collide with anything else on the page.
 *
 * This is explicitly NOT how real auth should work — there's no password,
 * no hashing, no server, no token expiry, and anyone with access to this
 * browser can read every "account" in plain text via devtools. It exists
 * only so Register / Login / Logout can be demonstrated end-to-end before
 * a real backend exists. See the README for what a real implementation
 * needs to replace this with.
 */

const ACCOUNTS_KEY = "aequo:accounts"; // { [email]: PrivateProfile }
const SESSION_KEY = "aequo:session"; // email of the currently "logged in" account

function readAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeAccounts(accounts) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // localStorage can fail (private browsing, quota, disabled) — the app
    // still works, it just won't remember the session on next visit.
  }
}

export function saveAccount(profile) {
  if (!profile.email) return;
  const accounts = readAccounts();
  accounts[profile.email] = profile;
  writeAccounts(accounts);
  try {
    localStorage.setItem(SESSION_KEY, profile.email);
  } catch {
    /* see above */
  }
}

export function findAccount(email) {
  const accounts = readAccounts();
  return accounts[(email || "").trim()] || null;
}

export function getSessionEmail() {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* see above */
  }
}
