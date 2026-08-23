import React from "react";
import Icon from "./components/ui/Icon.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { AppStateProvider, useAppState, useAppDispatch } from "./state/store.jsx";

import Hero from "./components/screens/Hero.jsx";
import Onboarding from "./components/screens/Onboarding.jsx";
import Home from "./components/screens/Home.jsx";
import Discover, { PartnerProfile } from "./components/screens/Discover.jsx";
import Connect, { MemberProfile } from "./components/screens/Connect.jsx";
import Community from "./components/screens/Community.jsx";
import Explore from "./components/screens/Explore.jsx";
import Nutrition from "./components/screens/Nutrition.jsx";
import Membership from "./components/screens/Membership.jsx";
import Profile from "./components/screens/Profile.jsx";

import BottomNav from "./components/layout/BottomNav.jsx";
import AICoach from "./components/layout/AICoach.jsx";
import WearableSheet from "./components/layout/WearableSheet.jsx";
import BookingSheet from "./components/layout/BookingSheet.jsx";

function StatusBar() {
  return (
    <div className="statusbar">
      <span>9:41</span>
    </div>
  );
}

// Which sub-screen (pushed onto screenStack) or which bottom-nav tab is
// currently active decides what renders. Sub-screens always take priority
// over the tab, matching the original prototype's behavior.
function MainScreen() {
  const state = useAppState();
  const activeSubScreen = state.screenStack[state.screenStack.length - 1] || null;

  if (activeSubScreen === "nutrition") return <Nutrition />;
  if (activeSubScreen === "membership") return <Membership />;
  if (activeSubScreen === "member") return <MemberProfile />;
  if (activeSubScreen === "partner") return <PartnerProfile />;

  if (state.tab === "discover") return <Discover />;
  if (state.tab === "connect") return <Connect />;
  if (state.tab === "community") return <Community />;
  if (state.tab === "explore") return <Explore />;
  if (state.tab === "profile") return <Profile />;
  return <Home />;
}

function Shell() {
  const state = useAppState();
  const dispatch = useAppDispatch();

  if (!state.onboarded) {
    if (state.showHero) return <Hero />;
    return (
      <>
        <StatusBar />
        <Onboarding />
      </>
    );
  }

  return (
    <>
      <StatusBar />
      <MainScreen />
      <BottomNav />
      <button className="fab" onClick={() => dispatch({ type: "open-ai" })}>
        <Icon name="spark" color="#FFFFFF" size={24} />
      </button>
      {state.wearableSheet && <WearableSheet />}
      {state.bookingDraft && <BookingSheet />}
      {state.aiOpen && <AICoach />}
    </>
  );
}

export default function App() {
  return (
    <div className="app">
      <ErrorBoundary>
        <AppStateProvider>
          <Shell />
        </AppStateProvider>
      </ErrorBoundary>
    </div>
  );
}
