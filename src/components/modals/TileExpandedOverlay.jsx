import { useState, useEffect, useCallback } from "react";
import { T, WIDGET_REGISTRY } from "@constants";
import { focusProps } from "@utils/helpers";
import { TagChip } from "@components/ui/TagChip";
import { WidgetBadge } from "@components/ui/WidgetBadge";
import { WidgetRenderer } from "@components/widgets/WidgetRenderer";
import { TileEditMenu } from "@components/tiles/TileEditMenu";
import { EditableWidgetTitle } from "@components/ui/EditableWidgetTitle";

export function TileExpandedOverlay({
  tile,
  onClose,
  onUpdate,
  onTileDeleted,
  onGapFill,
  isGapFilling,
}) {
  const [mounted, setMounted] = useState(false);
  const [showEditMenu, setShowEditMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const handlePinToggle = useCallback(() => {
    onUpdate({ ...tile, pinned: !tile.pinned });
  }, [tile, onUpdate]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const updateWidget = useCallback(
    (wid, updated) => {
      onUpdate({
        ...tile,
        widgets: tile.widgets.map((w) => (w.id === wid ? updated : w)),
      });
    },
    [tile, onUpdate],
  );

  const moveWidget = useCallback(
    (wid, direction) => {
      const idx = tile.widgets.findIndex((w) => w.id === wid);
      if (idx === -1) return;
      const newIdx = idx + direction;
      if (newIdx < 0 || newIdx >= tile.widgets.length) return;
      const newWidgets = [...tile.widgets];
      const [item] = newWidgets.splice(idx, 1);
      newWidgets.splice(newIdx, 0, item);
      onUpdate({ ...tile, widgets: newWidgets });
    },
    [tile, onUpdate],
  );

  const handleCloseEditMenu = useCallback(() => {
    setShowEditMenu(false);
  }, []);

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 200,
          background: "rgba(6,6,8,0.80)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          opacity: mounted ? 1 : 0,
          transition: "opacity 0.28s cubic-bezier(0.4,0,0.2,1)",
          willChange: "opacity",
        }}
      />
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          width: "85vw",
          maxWidth: 1080,
          height: "85vh",
          maxHeight: 820,
          transform: mounted
            ? "translate(-50%,-50%) scale(1)"
            : "translate(-50%,-50%) scale(0.90)",
          opacity: mounted ? 1 : 0,
          transition:
            "transform 0.32s cubic-bezier(0.34,1.56,0.64,1), opacity 0.28s cubic-bezier(0.4,0,0.2,1)",
          willChange: "transform, opacity",
          zIndex: 201,
          background: T.surface,
          border: `1px solid ${T.active}`,
          borderRadius: 18,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: `0 40px 120px rgba(0,0,0,0.92), 0 0 0 1px ${tile.color}18`,
        }}
      >
        {showEditMenu && (
          <TileEditMenu
            tile={tile}
            onClose={handleCloseEditMenu}
            onUpdate={onUpdate}
            onDelete={() => {
              onTileDeleted?.(tile.id);
              handleCloseEditMenu();
              onClose();
            }}
          />
        )}
        <div
          style={{
            height: 2,
            background: `linear-gradient(90deg,${tile.color}90,transparent)`,
            flexShrink: 0,
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "18px 24px 14px",
            borderBottom: `1px solid ${T.hairline}`,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              flexShrink: 0,
              background: `${tile.color}18`,
              border: `1px solid ${tile.color}30`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            {tile.emoji}
          </div>

          <div style={{ flex: 1 }}>
            <h2
              style={{
                margin: 0,
                fontSize: 20,
                fontWeight: 900,
                color: T.primary,
                fontFamily: "'Syne',sans-serif",
                letterSpacing: "-0.01em",
                cursor: "default",
              }}
            >
              {tile.title}
            </h2>
            <div style={{ display: "flex", gap: 5, marginTop: 5 }}>
              {tile.tags.map((t) => (
                <TagChip
                  key={t}
                  tag={t}
                  xs
                  active={null}
                  onClick={null}
                  onMouseEnter={null}
                  onMouseLeave={null}
                  collapsed={null}
                />
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => setShowEditMenu((v) => !v)}
              {...focusProps}
              style={{
                background: showEditMenu ? T.gold20 : T.raised,
                border: `1px solid ${showEditMenu ? T.gold : T.subtle}`,
                borderRadius: 8,
                padding: "7px 12px",
                color: showEditMenu ? T.gold : T.secondary,
                fontSize: 11,
                fontFamily: "monospace",
                fontWeight: 700,
                letterSpacing: "0.04em",
                cursor: "pointer",
                outline: "none",
                transition: "background 0.15s, border-color 0.15s",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = T.overlay)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = T.raised)
              }
            >
              <span style={{ fontSize: 12 }}>✎</span>
              <span>Edit</span>
            </button>
            <button
              onClick={handlePinToggle}
              {...focusProps}
              title={
                tile.pinned
                  ? "Unpin tile (always visible)"
                  : "Pin tile (never collapse)"
              }
              style={{
                background: tile.pinned ? T.gold20 : T.raised,
                border: `1px solid ${tile.pinned ? T.gold : T.subtle}`,
                borderRadius: 8,
                width: 34,
                height: 34,
                color: tile.pinned ? T.gold : T.secondary,
                cursor: "pointer",
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                outline: "none",
                transition: "background 0.15s, border-color 0.15s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = T.overlay)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = T.raised)
              }
            >
              {tile.pinned ? "◆" : "◇"}
            </button>
            <button
              onClick={() => onGapFill(tile.id)}
              disabled={isGapFilling}
              {...focusProps}
              style={{
                background: T.gold20,
                border: `1px solid ${T.gold}50`,
                borderRadius: 8,
                padding: "7px 14px",
                color: T.gold,
                fontSize: 11,
                fontFamily: "monospace",
                fontWeight: 800,
                letterSpacing: "0.06em",
                cursor: isGapFilling ? "not-allowed" : "pointer",
                opacity: isGapFilling ? 0.6 : 1,
                outline: "none",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => {
                if (!isGapFilling) e.currentTarget.style.background = T.gold40;
              }}
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = T.gold20)
              }
            >
              {isGapFilling ? "✦ THINKING..." : "✦ BRIDGE GAPS"}
            </button>

            <button
              onClick={onClose}
              {...focusProps}
              style={{
                background: T.raised,
                border: `1px solid ${T.subtle}`,
                borderRadius: 8,
                width: 34,
                height: 34,
                color: T.secondary,
                cursor: "pointer",
                fontSize: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                outline: "none",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = T.overlay)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = T.raised)
              }
            >
              ✕
            </button>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {tile.widgets.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                opacity: 0.3,
              }}
            >
              <span style={{ fontSize: 40 }}>⊕</span>
              <p
                style={{
                  color: T.secondary,
                  fontFamily: "monospace",
                  fontSize: 13,
                  margin: 0,
                }}
              >
                Drop widgets to begin
              </p>
            </div>
          ) : (
            tile.widgets.map((widget, index) => (
              <div
                key={widget.id}
                style={{
                  background: T.raised,
                  border: `1px solid ${T.subtle}`,
                  borderRadius: 12,
                  padding: "16px 18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 12,
                  }}
                >
                  <WidgetBadge type={widget.type} title={null} />
                  {/* Editable Title with Pencil Icon */}
                  <div
                    style={{
                      display: "inline-grid",
                      alignItems: "center",
                      // Column 1 is auto-sized by the mirror; Column 2 is the pencil
                      gridTemplateColumns: "auto 18px",
                      gap: "2px",
                      cursor: "text",
                    }}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                  >
                    <EditableWidgetTitle
                      widget={widget}
                      color={WIDGET_REGISTRY[widget.type]?.color || T.gold}
                      onUpdateTitle={(newTitle) =>
                        updateWidget(widget.id, {
                          ...widget,
                          title: newTitle,
                        })
                      }
                    />
                  </div>
                  {/* reorder controls */}
                  <div style={{ display: "flex", gap: 4, marginLeft: "auto" }}>
                    <button
                      onClick={() => moveWidget(widget.id, -1)}
                      disabled={index === 0}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: index === 0 ? "default" : "pointer",
                        color: T.secondary,
                        fontSize: 12,
                      }}
                      // change color on hover only if not disabled
                      onMouseEnter={(e) => {
                        if (index !== 0)
                          e.currentTarget.style.color = T.primary;
                      }}
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.color = T.secondary)
                      }
                    >
                      ▲
                    </button>
                    <button
                      onClick={() => moveWidget(widget.id, 1)}
                      disabled={index === tile.widgets.length - 1}
                      style={{
                        background: "none",
                        border: "none",
                        cursor:
                          index === tile.widgets.length - 1
                            ? "default"
                            : "pointer",
                        color: T.secondary,
                        fontSize: 12,
                      }}
                      onMouseEnter={(e) => {
                        if (index !== tile.widgets.length - 1)
                          e.currentTarget.style.color = T.primary;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = T.secondary;
                      }}
                    >
                      ▼
                    </button>
                  </div>
                </div>
                <WidgetRenderer
                  widget={widget}
                  onUpdate={(updated) => updateWidget(widget.id, updated)}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
