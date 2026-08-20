import React from "react";

/** A shimmering placeholder block — used for the brief moment a screen's
 * data is "loading" (currently just Home's initial mount; this is also
 * the pattern Stage 2 will reuse once there's real network data to wait on). */
export default function Skeleton({ width = "100%", height = 16, radius, style }) {
  return (
    <div
      className="skeleton"
      style={{ width, height, borderRadius: radius, ...style }}
    />
  );
}
