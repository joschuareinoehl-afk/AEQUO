import React, { useEffect, useRef } from "react";
import Icon from "../ui/Icon.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { QUICK_QUESTIONS, SAFETY_NOTE } from "../../lib/ai/index.js";

export default function AICoach() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const bodyRef = useRef(null);
  const c = state.chat;

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [c.msgs, c.options]);

  return (
    <div className="ai-overlay">
      <div className="ai-head">
        <div>
          <span className="t"><Icon name="spark" color="var(--gold)" size={17} /> AI Coach</span>
          <div className="ai-disclaimer">{SAFETY_NOTE}</div>
        </div>
        <button onClick={() => dispatch({ type: "close-ai" })}><Icon name="x" size={20} /></button>
      </div>
      <div className="ai-body" ref={bodyRef}>
        {c.msgs.map((m, i) => (
          <div className={"bubble " + m.from} key={i}>{m.text}</div>
        ))}

        {c.options.length > 0 &&
          c.options.map((o) => (
            <div className="ai-suggest-card" key={o.name}>
              <div className="ai-suggest-name">{o.name}</div>
              <div className="ai-suggest-sub">{o.sub}</div>
              <button className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "ai-book", value: o.name })}>
                Book
              </button>
            </div>
          ))}

        <div className="section-label" style={{ marginTop: c.msgs.length ? 16 : 0 }}>Ask Aequo</div>
        <div className="chips-row">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q.key}
              className="chip-reply"
              onClick={() => dispatch({ type: "ai-ask", key: q.key, value: q.label })}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
