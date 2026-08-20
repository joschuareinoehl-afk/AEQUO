import React from "react";

/**
 * A radial progress ring — replaces the old flat "82%" number-in-a-grid
 * display for percentage-based vitals (sleep, recovery). The value is
 * still shown as a number, but the ring gives it a shape and a sense of
 * "how full", which reads as considered data visualization rather than
 * a plain stat, without adding any new data that wasn't there before.
 */
export default function Ring({ value, color, size = 64, stroke = 6 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, value / 100));
  const offset = c - pct * c;

  return (
    <div className="vring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--line)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(.4,0,.2,1)" }}
        />
      </svg>
      <div className="vring-val">{value}%</div>
    </div>
  );
}
