import { useState } from "react";
import { T } from "@constants";
import { focusProps } from "@utils/helpers";

export function GhostItem({ ghost, onAccept, onDismiss }) {
  const [showR, setShowR] = useState(false);
  const [hov, setHov] = useState(false);

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        padding: "7px 9px",
        borderRadius: 7,
        border: `1.5px dashed ${hov ? T.gold40 : T.ghost}`,
        background: hov ? T.gold10 : "transparent",
        transition: "border-color 0.2s, background 0.2s",
      }}
    >
      <span
        style={{
          color: T.gold,
          opacity: 0.5,
          fontSize: 10,
          marginTop: 3,
          flexShrink: 0,
        }}
      >
        ✦
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            margin: 0,
            fontSize: 11.5,
            color: T.secondary,
            fontStyle: "italic",
            lineHeight: 1.5,
          }}
        >
          {ghost.text}
        </p>
        {showR && (
          <div
            style={{
              marginTop: 5,
              fontSize: 10.5,
              color: T.muted,
              background: T.raised,
              borderRadius: 5,
              padding: "4px 8px",
              lineHeight: 1.5,
            }}
          >
            💡 {ghost.rationale}
          </div>
        )}
      </div>
      <div style={{ display: "flex", gap: 3, flexShrink: 0, marginTop: 1 }}>
        <button
          onClick={() => setShowR((s) => !s)}
          {...focusProps}
          style={{
            background: "none",
            border: `1px solid ${T.ghost}`,
            borderRadius: 4,
            cursor: "pointer",
            color: T.muted,
            fontSize: 10,
            padding: "1px 5px",
            outline: "none",
          }}
        >
          ?
        </button>
        <button
          onClick={onAccept}
          {...focusProps}
          style={{
            background: `${T.success}18`,
            border: `1px solid ${T.success}30`,
            borderRadius: 4,
            cursor: "pointer",
            color: T.success,
            fontSize: 10,
            padding: "1px 6px",
            outline: "none",
          }}
        >
          ✓
        </button>
        <button
          onClick={onDismiss}
          {...focusProps}
          style={{
            background: `${T.danger}18`,
            border: `1px solid ${T.danger}30`,
            borderRadius: 4,
            cursor: "pointer",
            color: T.danger,
            fontSize: 10,
            padding: "1px 6px",
            outline: "none",
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
