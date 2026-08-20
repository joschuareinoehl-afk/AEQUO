import React from "react";
import Icon from "./ui/Icon.jsx";

/**
 * The original prototype had zero error handling anywhere (audit point 15).
 * Since there's still no async/network code yet, a full error-handling
 * strategy doesn't apply — but a render crash in any one screen currently
 * took down the entire white page with no recovery. This catches that case.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("Aequo crashed:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="screen">
          <div className="state-block">
            <div className="state-icon" style={{ background: "rgba(193,91,74,.12)" }}>
              <Icon name="x" color="var(--danger)" size={22} />
            </div>
            <div className="state-title">Something went wrong</div>
            <p className="state-text">This screen hit an unexpected error. Reloading usually fixes it.</p>
            <button className="btn btn-gold" onClick={() => window.location.reload()}>
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
