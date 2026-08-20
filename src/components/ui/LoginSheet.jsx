import React, { useState } from "react";
import Icon from "./Icon.jsx";
import { useAppDispatch } from "../../state/store.jsx";
import { login } from "../../lib/auth/index.js";

/**
 * A lightweight login sheet for returning users. Since there's no real
 * backend yet, "login" means: look up an account previously registered
 * on this device (see src/lib/auth/). That's an honest simulation of the
 * flow, not a fake — it just can't know about accounts created on a
 * different device, the way a real backend-backed login would.
 */
export default function LoginSheet({ onClose }) {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const result = login(email);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    dispatch({ type: "restore-session", profile: result.profile });
  };

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <h2 style={{ fontSize: 19, marginBottom: 6 }}>Log in</h2>
        <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12.5, color: "var(--muted)", marginBottom: 18 }}>
          Enter the email you used to create your Aequo account on this device.
        </p>
        <input
          className="input"
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
        />
        {error && <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12, color: "var(--danger)", marginTop: 10 }}>{error}</p>}
        <button className="btn btn-gold btn-block" style={{ marginTop: 16 }} onClick={submit}>
          Log in <Icon name="arrow" size={16} />
        </button>
        <button className="btn btn-outline btn-block" style={{ marginTop: 10 }} onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
