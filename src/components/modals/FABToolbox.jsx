import { useState } from "react";
import { useDrag } from "@contexts/DragContext";
import { T, WIDGET_REGISTRY } from "@constants";
import { focusProps } from "@utils/helpers";

export function FABToolbox({ onCreateBlankTile }) {
  const [open, setOpen] = useState(false);
  const { startDrag, endDrag } = useDrag();
  const [dragging, setDragging] = useState(false);

  const handleDragStart = (e, type) => {
    console.log("🎯 FAB drag start:", type);
    setDragging(true);
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData("widget-type", type);
    e.dataTransfer.setData("text/plain", type);

    // Create drag image
    const dragImg = e.target.cloneNode(true);
    dragImg.style.position = "absolute";
    dragImg.style.top = "-1000px";
    document.body.appendChild(dragImg);
    e.dataTransfer.setDragImage(dragImg, 0, 0);
    setTimeout(() => document.body.removeChild(dragImg), 0);

    startDrag("widget", type);

    // Close menu after drag starts
    setTimeout(() => setOpen(false), 50);
  };

  const handleDragEnd = () => {
    console.log("🎯 FAB drag end");
    setDragging(false);
    endDrag();
  };

  return (
    <div style={{ position: "fixed", bottom: 26, left: 26, zIndex: 60 }}>
      {/* Menu */}
      <div
        style={{
          position: "absolute",
          bottom: 58,
          left: 0,
          background: T.surface,
          border: `1px solid ${T.mid}`,
          borderRadius: 14,
          padding: "9px 0",
          boxShadow: "0 24px 64px rgba(0,0,0,0.80)",
          minWidth: 208,
          opacity: open ? 1 : 0,
          transform: open
            ? "translateY(0) scale(1)"
            : "translateY(10px) scale(0.97)",
          pointerEvents: open ? "all" : "none",
          transition:
            "opacity 0.2s cubic-bezier(0.4,0,0.2,1), transform 0.2s cubic-bezier(0.4,0,0.2,1)",
          willChange: "opacity, transform",
          zIndex: 61,
        }}
      >
        <div
          style={{
            padding: "2px 14px 9px",
            borderBottom: `1px solid ${T.hairline}`,
            marginBottom: 5,
          }}
        >
          <span
            style={{
              fontSize: 8.5,
              color: T.muted,
              fontFamily: "monospace",
              letterSpacing: "0.1em",
            }}
          >
            WIDGET TOOLBOX
          </span>
        </div>

        {Object.entries(WIDGET_REGISTRY).map(([type, wt]) => (
          <div
            key={type}
            draggable="true"
            onDragStart={(e) => handleDragStart(e, type)}
            onDragEnd={handleDragEnd}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              padding: "7px 14px",
              cursor: "grab",
              transition: "background 0.12s",
              userSelect: "none",
              WebkitUserSelect: "none",
              MozUserSelect: "none",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = T.raised)}
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            <span
              style={{
                fontSize: 13,
                color: wt.color,
                flexShrink: 0,
                pointerEvents: "none",
              }}
            >
              {wt.icon}
            </span>
            <div style={{ pointerEvents: "none" }}>
              <div
                style={{ fontSize: 11.5, color: T.primary, fontWeight: 600 }}
              >
                {wt.label}
              </div>
              <div style={{ fontSize: 9, color: T.muted }}>{wt.desc}</div>
            </div>
          </div>
        ))}

        <div style={{ height: 1, background: T.hairline, margin: "5px 0" }} />

        <div
          onClick={() => {
            onCreateBlankTile();
            setOpen(false);
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 11,
            padding: "7px 14px",
            cursor: "pointer",
            transition: "background 0.12s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = T.raised)}
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "transparent")
          }
        >
          <span style={{ fontSize: 13, color: T.secondary }}>⊕</span>
          <div>
            <div style={{ fontSize: 11.5, color: T.primary, fontWeight: 600 }}>
              New Empty Frame
            </div>
            <div style={{ fontSize: 9, color: T.muted }}>Blank tile shell</div>
          </div>
        </div>
      </div>

      {/* FAB Button */}
      <button
        onClick={() => setOpen((s) => !s)}
        {...focusProps}
        style={{
          width: 48,
          height: 48,
          borderRadius: 13,
          background: open ? T.gold : T.surface,
          border: `1px solid ${open ? T.gold : T.mid}`,
          cursor: "pointer",
          color: open ? T.void : T.primary,
          fontSize: 19,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: open
            ? `0 0 0 1px ${T.gold}50, 0 8px 32px ${T.gold40}`
            : "0 6px 24px rgba(0,0,0,0.55)",
          transition:
            "background 0.2s cubic-bezier(0.4,0,0.2,1), box-shadow 0.2s cubic-bezier(0.4,0,0.2,1), color 0.2s, border-color 0.2s",
          willChange: "transform",
          outline: "none",
          zIndex: 62,
        }}
        // increase size on hover + transition
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.08)";
          e.currentTarget.style.transition = "transform 0.2s cubic-bezier(0.4,0,0.2,1)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
        }}
      >
        <span
          style={{
            display: "inline-block",
            transform: open ? "rotate(45deg)" : "rotate(0deg)",
            transition: "transform 0.2s cubic-bezier(0.4,0,0.2,1)",
            willChange: "transform",
            lineHeight: 1,
          }}
        >
          ⊞
        </span>
      </button>
    </div>
  );
}
