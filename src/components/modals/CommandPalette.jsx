// src/components/modals/CommandPalette.jsx
import { useState, useRef, useEffect } from "react";
import { T, FONTS } from "@constants";

export function CommandPalette({ open, onClose, onCreateTile, onSetLens }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => setActive(true));
      setTimeout(() => ref.current?.focus(), 50);
      setQ("");
      return () => cancelAnimationFrame(raf);
    } else {
      setActive(false);
    }
  }, [open]);

  if (!open) return null;

  const cmds = [
    {
      label: "New empty frame",
      icon: "⊕",
      action: () => {
        onCreateTile();
        onClose();
      },
    },
    {
      label: "Filter: Study",
      icon: "◎",
      action: () => {
        onSetLens(["Study"]);
        onClose();
      },
    },
    {
      label: "Filter: Deep-Work",
      icon: "◎",
      action: () => {
        onSetLens(["Deep-Work"]);
        onClose();
      },
    },
    {
      label: "Filter: Personal",
      icon: "◎",
      action: () => {
        onSetLens(["Personal"]);
        onClose();
      },
    },
    {
      label: "Filter: Creative",
      icon: "◎",
      action: () => {
        onSetLens(["Creative"]);
        onClose();
      },
    },
    {
      label: "Filter: Health",
      icon: "◎",
      action: () => {
        onSetLens(["Health"]);
        onClose();
      },
    },
    {
      label: "Clear all filters",
      icon: "○",
      action: () => {
        onSetLens([]);
        onClose();
      },
    },
  ];

  const filtered = cmds.filter(
    (c) => !q || c.label.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(10,10,10,0.85)",
          zIndex: 300,
          backdropFilter: "blur(6px)",
          opacity: active ? 1 : 0,
          transition: "opacity 0.2s ease",
        }}
      />
      <div
        style={{
          position: "fixed",
          top: "18%",
          left: "50%",
          transform: active
            ? "translateX(-50%) translateY(0) scale(1)"
            : "translateX(-50%) translateY(-10px) scale(0.98)",
          width: 460,
          background: T.raised,
          border: `1px solid ${T.hairline}`,
          borderRadius: 20,
          zIndex: 301,
          overflow: "hidden",
          boxShadow: "0 40px 100px rgba(0,0,0,0.6)",
          opacity: active ? 1 : 0,
          transition:
            "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "13px 18px",
            borderBottom: `1px solid ${T.hairline}`,
          }}
        >
          <span
            style={{ color: T.muted, fontSize: 14, fontFamily: FONTS.mono }}
          >
            ⌘
          </span>
          <input
            ref={ref}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="What would you like to do?"
            style={{
              flex: 1,
              background: "none",
              border: "none",
              outline: "none",
              fontSize: 14,
              color: T.primary,
              fontFamily: FONTS.sans,
            }}
          />
          <kbd
            style={{
              fontSize: 9,
              color: T.muted,
              background: T.surface,
              padding: "2px 7px",
              borderRadius: 40,
              fontFamily: FONTS.mono,
            }}
          >
            ESC
          </kbd>
        </div>
        <div style={{ padding: "5px 0" }}>
          {filtered.map((cmd, i) => (
            <button
              key={i}
              onClick={cmd.action}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                padding: "10px 18px",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: T.primary,
                fontSize: 13,
                fontFamily: FONTS.sans,
                textAlign: "left",
                transition: "background 0.1s",
                outline: "none",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = T.overlay)
              }
              onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
              onFocus={(e) => (e.currentTarget.style.background = T.overlay)}
              onBlur={(e) => (e.currentTarget.style.background = "none")}
            >
              <span style={{ color: T.gold, fontSize: 13 }}>{cmd.icon}</span>
              {cmd.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
