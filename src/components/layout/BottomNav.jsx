import React from "react";
import Icon from "../ui/Icon.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";

const TABS = [
  { key: "home", label: "Home", icon: "home" },
  { key: "explore", label: "Explore", icon: "network" },
  { key: "discover", label: "Discover", icon: "compass" },
  { key: "connect", label: "Connect", icon: "users" },
  { key: "community", label: "Community", icon: "calendar" },
  { key: "profile", label: "Profile", icon: "user" },
];

export default function BottomNav() {
  const state = useAppState();
  const dispatch = useAppDispatch();

  return (
    <div className="bottomnav">
      {TABS.map((t) => {
        const active = state.tab === t.key && state.screenStack.length === 0;
        return (
          <button key={t.key} className={"navbtn" + (active ? " active" : "")} onClick={() => dispatch({ type: "set-tab", key: t.key })}>
            <Icon name={t.icon} color={active ? "var(--gold)" : "#9CAAA4"} size={20} />
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
