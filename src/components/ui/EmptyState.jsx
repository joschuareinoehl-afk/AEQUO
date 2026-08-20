import React from "react";
import Icon from "./Icon.jsx";

/** Consistent "nothing to show" state — e.g. a member that no longer exists. */
export default function EmptyState({ message, icon = "compass" }) {
  return (
    <div className="screen">
      <div className="state-block">
        <div className="state-icon">
          <Icon name={icon} color="#8b968f" size={24} />
        </div>
        <div className="state-title">Nothing here</div>
        <p className="state-text">{message}</p>
      </div>
    </div>
  );
}
