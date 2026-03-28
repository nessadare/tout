import { useState, useEffect, useRef } from "react";
import { T } from "@constants";
import { GhostItem } from "@components/ui/GhostItem";

export function NoteWidget({ widget, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(widget.data.content || "");
  const ghosts = (widget.ghosts || []).filter((g) => g.status === "proposed");
  const taRef = useRef(null);

  useEffect(() => {
    if (editing) taRef.current?.focus();
  }, [editing]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div
        onClick={() => setEditing(true)}
        style={{
          background: T.raised,
          borderRadius: 8,
          border: `1px solid ${editing ? T.gold : T.subtle}`,
          boxShadow: editing ? T.goldFocusRing : "none",
          transition: "border-color 0.15s, box-shadow 0.15s",
          overflow: "hidden",
        }}
      >
        {editing ? (
          <textarea
            ref={taRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={() => {
              setEditing(false);
              onUpdate({ ...widget, data: { ...widget.data, content } });
            }}
            style={{
              width: "100%",
              minHeight: 90,
              background: "transparent",
              border: "none",
              outline: "none",
              resize: "vertical",
              padding: "9px 11px",
              fontSize: 12,
              color: T.primary,
              lineHeight: 1.65,
              fontFamily: "inherit",
            }}
          />
        ) : (
          <div
            style={{
              padding: "9px 11px",
              fontSize: 12,
              color: T.secondary,
              lineHeight: 1.65,
              cursor: "text",
              minHeight: 65,
              whiteSpace: "pre-wrap",
            }}
          >
            {content || (
              <span style={{ color: T.muted, fontStyle: "italic" }}>
                Click to write...
              </span>
            )}
          </div>
        )}
      </div>

      {ghosts.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <div
            style={{
              fontSize: 9,
              color: T.gold,
              fontFamily: "monospace",
              letterSpacing: "0.08em",
              opacity: 0.8,
            }}
          >
            ✦ AI NOTES
          </div>
          {ghosts.map((g) => (
            <GhostItem
              key={g.id}
              ghost={g}
              onAccept={() =>
                onUpdate({
                  ...widget,
                  ghosts: (widget.ghosts || []).filter((x) => x.id !== g.id),
                })
              }
              onDismiss={() =>
                onUpdate({
                  ...widget,
                  ghosts: (widget.ghosts || []).filter((x) => x.id !== g.id),
                })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
