import React from "react";
import Icon from "./Icon.jsx";
import { useAppDispatch } from "../../state/store.jsx";

/**
 * Single shared top bar used by every screen.
 *
 * Before this refactor, each screen (Home, Discover ×2, Connect,
 * Community, Nutrition, Membership, MemberProfile, Profile) hand-rolled
 * its own near-identical topbar markup — same structure, same avatar
 * button, same "back" button, copy-pasted 8 times. This is that markup,
 * once, parameterised.
 *
 * - `back`: renders the "‹ Back" variant and dispatches "back".
 * - otherwise: renders `title` on the left, and an avatar button on the
 *   right that jumps to the Profile tab — unless `avatar={false}`
 *   (used by the Profile screen itself, which doesn't link to itself).
 */
export default function TopBar({ title, avatar = true, back = false }) {
  const dispatch = useAppDispatch();

  if (back) {
    return (
      <div className="topbar">
        <button className="topbar-back" onClick={() => dispatch({ type: "back" })}>
          <Icon name="chevronL" size={16} /> Back
        </button>
        <span />
      </div>
    );
  }

  return (
    <div className="topbar">
      <span className="brand">{title}</span>
      {avatar ? (
        <button className="avatar" onClick={() => dispatch({ type: "set-tab", key: "profile" })}>
          Y
        </button>
      ) : (
        <span />
      )}
    </div>
  );
}
