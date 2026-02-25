import { useState, useRef, useEffect } from "react";
import { useDrag } from "@contexts/DragContext";
import { T } from "@constants";
import { focusProps } from "@utils/helpers";

export function SandboxDrawer({
  open,
  items,
  onAddItem,
  onRemoveItem,
  onClose,
}) {
  const [input, setInput] = useState("");
  const inputRef = useRef();
  const { startDrag, endDrag, isDragging } = useDrag();

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 220);
  }, [open]);

  const submit = () => {
    if (!input.trim()) return;
    onAddItem({
      id: `s${Date.now()}`,
      text: input.trim(),
      type: input.startsWith("http") ? "link" : "note",
      tags: [],
    });
    setInput("");
  };

  const handleDragStart = (e, item) => {
    console.log("📦 Sandbox drag start:", item);
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData("sandbox-item", JSON.stringify(item));
    e.dataTransfer.setData("text/plain", item.text);
    e.dataTransfer.setData("sandbox-item-id", item.id);

    // Create a visible drag image
    const dragImg = document.createElement("div");
    dragImg.style.position = "absolute";
    dragImg.style.top = "-1000px";
    dragImg.style.padding = "8px 12px";
    dragImg.style.background = T.overlay;
    dragImg.style.border = `2px solid ${item.type === "link" ? T.teal : T.violet}`;
    dragImg.style.borderRadius = "8px";
    dragImg.style.color = T.primary;
    dragImg.style.fontSize = "12px";
    dragImg.style.maxWidth = "200px";
    dragImg.textContent = item.text;
    document.body.appendChild(dragImg);
    e.dataTransfer.setDragImage(dragImg, 0, 0);
    setTimeout(() => document.body.removeChild(dragImg), 0);

    startDrag("sandbox", item);
  };

  const handleDragEnd = (itemId) => {
    console.log("📦 Sandbox drag end:", itemId);
    endDrag();
    // Note: We DON'T remove here anymore - only on successful drop
  };

  return (
    <>
      {/* REMOVED: Dark backdrop that was blocking view */}

      {/* Drawer */}
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: 314,
          background: T.surface,
          borderLeft: `1px solid ${T.subtle}`,
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
          willChange: "transform",
          boxShadow: "-24px 0 80px rgba(0,0,0,0.7)",
          pointerEvents: open ? "auto" : "none", // Allow interaction when open
        }}
      >
        <div
          style={{
            padding: "18px 18px 14px",
            borderBottom: `1px solid ${T.hairline}`,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: 11,
                  fontWeight: 900,
                  fontFamily: "monospace",
                  color: T.primary,
                  letterSpacing: "0.12em",
                }}
              >
                SANDBOX
              </h2>
              <p
                style={{
                  margin: "2px 0 0",
                  fontSize: 10.5,
                  color: T.secondary,
                }}
              >
                Dump anything. Structure later.
              </p>
            </div>
            <button
              onClick={onClose}
              {...focusProps}
              style={{
                background: "none",
                border: "none",
                color: T.muted,
                cursor: "pointer",
                fontSize: 16,
                padding: 4,
                outline: "none",
                lineHeight: 1,
              }}
            >
              ✕
            </button>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="Thought, link, idea..."
              style={{
                flex: 1,
                background: T.raised,
                border: `1px solid ${T.subtle}`,
                borderRadius: 8,
                padding: "7px 10px",
                fontSize: 12,
                color: T.primary,
                outline: "none",
                fontFamily: "inherit",
                transition: "border-color 0.15s, box-shadow 0.15s",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = T.focus;
                e.currentTarget.style.boxShadow = T.focusRing;
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = T.subtle;
                e.currentTarget.style.boxShadow = "none";
              }}
            />
            <button
              onClick={submit}
              style={{
                background: T.gold20,
                border: `1px solid ${T.gold}50`,
                borderRadius: 8,
                padding: "7px 13px",
                color: T.gold,
                fontSize: 18,
                cursor: "pointer",
                lineHeight: 1,
                outline: "none",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = T.gold40)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = T.gold20)
              }
            >
              +
            </button>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "11px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          {items.length === 0 && (
            <div style={{ textAlign: "center", marginTop: 48 }}>
              <div style={{ fontSize: 30, marginBottom: 10, opacity: 0.1 }}>
                ◉
              </div>
              <p
                style={{
                  color: T.muted,
                  fontSize: 11,
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                Brain dump lives here.
                <br />
                No structure required.
              </p>
            </div>
          )}

          {items.map((item) => (
            <div
              key={item.id}
              draggable="true"
              onDragStart={(e) => handleDragStart(e, item)}
              onDragEnd={() => handleDragEnd(item.id)}
              style={{
                background: T.raised,
                borderRadius: 9,
                border: `1px solid ${T.subtle}`,
                borderLeft: `2.5px solid ${item.type === "link" ? T.teal : T.violet}`,
                padding: "9px 11px",
                cursor: "grab",
                transition:
                  "border-color 0.15s, background 0.15s, opacity 0.15s",
                userSelect: "none",
                WebkitUserSelect: "none",
                opacity: 1, // Always full opacity
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = T.overlay;
                e.currentTarget.style.borderColor =
                  item.type === "link" ? T.teal : T.violet;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = T.raised;
                e.currentTarget.style.borderColor = T.subtle;
                e.currentTarget.style.borderLeftColor =
                  item.type === "link" ? T.teal : T.violet;
              }}
            >
              <div
                style={{ display: "flex", alignItems: "flex-start", gap: 6 }}
              >
                <span
                  style={{
                    fontSize: 10,
                    color: item.type === "link" ? T.teal : T.violet,
                    marginTop: 2,
                    flexShrink: 0,
                  }}
                >
                  {item.type === "link" ? "⊞" : "◎"}
                </span>
                <p
                  style={{
                    margin: 0,
                    fontSize: 11.5,
                    color: T.primary,
                    lineHeight: 1.5,
                    wordBreak: "break-all",
                  }}
                >
                  {item.text}
                </p>
              </div>
              <div
                style={{
                  fontSize: 8.5,
                  color: T.muted,
                  marginTop: 4,
                  fontFamily: "monospace",
                }}
              >
                ⠿ drag to tile
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            padding: "9px 14px",
            borderTop: `1px solid ${T.hairline}`,
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 9.5,
              color: T.muted,
              textAlign: "center",
              fontFamily: "monospace",
            }}
          >
            {items.length} item{items.length !== 1 ? "s" : ""} · drag to inject
          </p>
        </div>
      </div>
    </>
  );
}
