import React from "react";

/**
 * A row of pill-shaped tags. Used by the member profile (interests,
 * looking-for, sports, communities) and the user's own Profile screen
 * (selected interests) — previously two separate, slightly different
 * implementations of the same thing.
 */
export default function TagRow({ items, emptyLabel }) {
  if (!items || items.length === 0) {
    return emptyLabel ? (
      <span className="empty-note" style={{ padding: 0 }}>
        {emptyLabel}
      </span>
    ) : null;
  }
  return (
    <div className="tagrow">
      {items.map((item) => (
        <span className="tag" key={item}>
          {item}
        </span>
      ))}
    </div>
  );
}

/** A labelled TagRow — the "section label + tags" pattern used on the member profile. */
export function TagBlock({ label, items }) {
  return (
    <div className="tagblock">
      <div className="section-label">{label}</div>
      <TagRow items={items} />
    </div>
  );
}
