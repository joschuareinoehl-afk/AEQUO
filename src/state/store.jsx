import React, { createContext, useContext, useReducer, useEffect } from "react";
import { buildUserContext, askAI } from "../lib/ai/index.js";
import { describeReadiness } from "../lib/ai/reasoning.js";
import { buildPrivateProfile } from "../lib/user/model.js";
import { register, restoreSession } from "../lib/auth/index.js";
import { createBooking } from "../lib/booking/index.js";
import { selectTier } from "../lib/billing/index.js";

// This is the same flat state shape as the original prototype's global
// `state` object — deliberately not split into a dozen separate hooks,
// so the mapping back to the old code stays obvious and reviewable.
export const initialState = {
  onboarded: false,
  showHero: true,
  obStep: 0,
  ob: { welcome: [], interests: [], goals: [], occupation: null, connectPrefs: [], visibility: "nearby" },

  // Simulated auth — see src/lib/auth/. "guest" until onboarding
  // (registration) completes or a previous local session is restored.
  auth: { status: "guest" },
  account: { name: "", email: "", createdAt: null },
  sports: [],
  location: { city: "Miami, FL", radius: "5 mi" },

  tab: "home",
  aiOpen: false,
  wearableSheet: false,
  activePartner: null,
  activeMember: null,
  discoverView: "list",
  discoverFilter: "All",

  joinedEvents: {},
  // Structured booking records instead of a bare {partnerId: true} map —
  // each entry is what a real `bookings` table row would look like (see
  // lib/booking/index.js and the database schema's bookings table).
  bookings: [],
  bookingDraft: null, // partnerId while the booking sheet is open, else null

  // Small additions vs. the original: the prototype used direct DOM
  // mutation (el.textContent = 'Sent ✓') for the Connect "Say Hi" button
  // and the "Shop Ingredients" button. That approach doesn't exist in
  // React's model, so those two now live in state instead — same visual
  // result, done the React way.
  sentConnections: {},
  // Real shopping list instead of a one-off "added" flag — items accumulate
  // across recipes and can be checked off individually.
  shoppingList: [],
  dietaryPreference: "none",

  wearable: { sleep: "normal", recovery: "normal", stress: "moderate" },
  // Heart rate, HRV, steps and training load are no longer stored here —
  // they're derived live from `wearable` via src/lib/wearable, so they
  // stay consistent with sleep/recovery/stress instead of sitting frozen
  // at a fixed number regardless of which preset is active.

  chat: { msgs: [], options: [] },
  nutritionMode: "eat",
  membership: "free",

  screenStack: [], // sub-screens: 'nutrition' | 'membership' | 'member'
};

function reducer(state, action) {
  const { type, key, group, id, value } = action;

  switch (type) {
    // ---- onboarding ----
    case "ob-toggle": {
      const arr = state.ob[group];
      const has = arr.includes(key);
      return {
        ...state,
        ob: { ...state.ob, [group]: has ? arr.filter((x) => x !== key) : [...arr, key] },
      };
    }
    case "ob-select":
      return { ...state, ob: { ...state.ob, [group]: key } };
    case "ob-visibility":
      return { ...state, ob: { ...state.ob, visibility: key } };
    case "account-field":
      return { ...state, account: { ...state.account, [group]: value } };
    case "toggle-sport": {
      const has = state.sports.includes(key);
      return { ...state, sports: has ? state.sports.filter((s) => s !== key) : [...state.sports, key] };
    }
    case "set-location":
      return { ...state, location: { ...state.location, [group]: value } };
    case "hero-start":
      return { ...state, showHero: false };
    case "ob-next":
      return { ...state, obStep: state.obStep + 1 };
    case "ob-finish":
      return { ...state, onboarded: true, tab: "home", auth: { status: "authenticated" } };

    // ---- session (see AppStateProvider effects for the localStorage side of this) ----
    case "restore-session": {
      const p = action.profile;
      return {
        ...state,
        onboarded: true,
        showHero: false,
        tab: "home",
        auth: { status: "authenticated" },
        account: { name: p.name || "", email: p.email || "", createdAt: p.createdAt || null },
        ob: {
          ...state.ob,
          welcome: p.welcomeIntent || [],
          interests: p.interests || [],
          goals: p.goals || [],
          occupation: p.occupation || null,
          connectPrefs: p.lookingFor || [],
          visibility: p.privacy?.visibility || "nearby",
        },
        sports: p.sports || [],
        location: p.location || state.location,
        membership: p.membership || "free",
      };
    }
    case "logout":
      return { ...initialState };

    // ---- nav ----
    case "set-tab":
      return { ...state, tab: key, screenStack: [], activePartner: null };
    case "push-screen":
      return { ...state, screenStack: [...state.screenStack, key] };
    case "back":
      return { ...state, screenStack: state.screenStack.slice(0, -1) };

    // ---- AI coach ----
    case "open-ai": {
      if (state.chat.msgs.length > 0) return { ...state, aiOpen: true };
      const context = buildUserContext(state);
      return {
        ...state,
        aiOpen: true,
        chat: { msgs: [{ from: "ai", text: describeReadiness(context) }], options: [] },
      };
    }
    case "close-ai":
      return { ...state, aiOpen: false, chat: { msgs: [], options: [] } };
    case "ai-ask": {
      const context = buildUserContext(state);
      const result = askAI(key, context);
      return {
        ...state,
        chat: {
          options: result.options || [],
          msgs: [
            ...state.chat.msgs,
            { from: "user", text: value },
            { from: "ai", text: result.headline },
            { from: "ai", text: result.why },
          ],
        },
      };
    }
    case "ai-book":
      return {
        ...state,
        chat: {
          options: [],
          msgs: [...state.chat.msgs, { from: "ai", text: `${value} is booked. I'll remind you before it starts.` }],
        },
      };

    // ---- wearable ----
    case "open-wearable":
      return { ...state, wearableSheet: true };
    case "close-wearable":
      return { ...state, wearableSheet: false };
    case "set-wearable":
      return { ...state, wearable: { ...state.wearable, [group]: key } };

    // ---- discover ----
    case "discover-filter":
      return { ...state, discoverFilter: key, activePartner: null };
    case "discover-view":
      return { ...state, discoverView: key, activePartner: null };
    case "open-booking":
      return { ...state, bookingDraft: id };
    case "close-booking":
      return { ...state, bookingDraft: null };
    case "confirm-booking": {
      const booking = createBooking(value); // value: { partnerId, partnerName, offerName, price, timeSlot }
      return { ...state, bookings: [...state.bookings, booking], bookingDraft: null };
    }
    case "map-select":
      return { ...state, activePartner: id };

    // ---- connect ----
    case "open-member":
      return { ...state, activeMember: id, screenStack: [...state.screenStack, "member"] };
    case "send-connection":
      return { ...state, sentConnections: { ...state.sentConnections, [id]: true } };

    // ---- community ----
    case "join-event":
      return { ...state, joinedEvents: { ...state.joinedEvents, [id]: !state.joinedEvents[id] } };

    // ---- nutrition ----
    case "nutrition-mode":
      return { ...state, nutritionMode: key };
    case "set-dietary-preference":
      return { ...state, dietaryPreference: key };
    case "add-recipe-to-shopping-list": {
      // value: { recipeName, ingredients: [{name, amount}] }
      const existingKeys = new Set(state.shoppingList.map((i) => i.recipeName + "|" + i.name));
      const additions = value.ingredients
        .filter((ing) => !existingKeys.has(value.recipeName + "|" + ing.name))
        .map((ing) => ({ name: ing.name, amount: ing.amount, recipeName: value.recipeName, checked: false }));
      return { ...state, shoppingList: [...state.shoppingList, ...additions] };
    }
    case "toggle-shopping-item":
      return {
        ...state,
        shoppingList: state.shoppingList.map((item, i) => (i === id ? { ...item, checked: !item.checked } : item)),
      };
    case "clear-shopping-list":
      return { ...state, shoppingList: [] };

    // ---- membership ----
    case "select-membership":
      return { ...state, membership: selectTier(key) };

    default:
      return state;
  }
}

const StateContext = createContext(null);
const DispatchContext = createContext(null);

export function AppStateProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // On first mount: resume a session left over from last time on this
  // device (the simulated equivalent of a server checking a session
  // cookie / JWT). If nothing's stored, the app just starts at Hero as
  // normal — this is a no-op for a first-time visitor.
  useEffect(() => {
    const restored = restoreSession();
    if (restored) dispatch({ type: "restore-session", profile: restored });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Whenever the signed-in user's profile-relevant state changes, persist
  // it. This covers both the moment registration completes (auth flips to
  // "authenticated" right after onboarding) and any later edit made in
  // Profile (sports, interests, location, visibility, ...) — one save
  // path for both, the way a real "update profile" endpoint would work.
  useEffect(() => {
    if (state.auth.status !== "authenticated") return;
    register(buildPrivateProfile(state));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.auth.status, state.account.email, state.account.name, state.ob, state.sports, state.location, state.membership]);

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>{children}</DispatchContext.Provider>
    </StateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(StateContext);
  if (ctx === null) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}

export function useAppDispatch() {
  const ctx = useContext(DispatchContext);
  if (ctx === null) throw new Error("useAppDispatch must be used inside AppStateProvider");
  return ctx;
}
