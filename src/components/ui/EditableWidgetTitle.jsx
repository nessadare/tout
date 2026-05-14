import { useState } from "react";
import { T } from "@constants";

export function EditableWidgetTitle({ widget, onUpdateTitle, color }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div
      style={{
        display: "inline-grid",
        alignItems: "center",
        gridTemplateColumns: "auto 18px",
        gap: "2px",
        cursor: "text",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        style={{ display: "grid", position: "relative", alignItems: "center" }}
      >
        {/* Width Mirror */}
        <span
          style={{
            gridArea: "1/1",
            visibility: "hidden",
            whiteSpace: "pre",
            fontSize: 11,
            fontFamily: "inherit",
            fontWeight: 800,
            padding: "0 1px",
            minWidth: "1ch",
          }}
        >
          {widget.title || "Title"}
        </span>

        <input
          className="editable-title-input" // class to remove focus ring
          value={widget.title || ""}
          onChange={(e) => onUpdateTitle(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Title"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            fontSize: 11,
            color: T.primary,
            background: "transparent",
            border: "none",
            borderBottom:
              isFocused || isHovered
                ? `1px solid ${T.subtle}`
                : "1px solid transparent",
            transition: "border-color 0.2s ease",
            outline: "none",
            padding: "0 1px",
            margin: 0,
            fontFamily: "inherit",
            fontWeight: 800,
            boxShadow: "none", // ensure no box-shadow
          }}
        />
      </div>

      <span
        style={{
          fontSize: 10,
          color: isFocused ? color : T.muted,
          opacity: isFocused ? 0.8 : isHovered ? 0.6 : 0.2,
          userSelect: "none",
          pointerEvents: "none",
          transition: "opacity 0.2s, color 0.2s",
          textAlign: "center",
        }}
      >
        ✎
      </span>

      <style>{`
        .editable-title-input:focus-visible {
          box-shadow: none !important;
          outline: none;
        }
      `}</style>
    </div>
  );
}
