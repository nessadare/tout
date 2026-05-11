import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDrag } from "@contexts/DragContext";
import { T, WIDGET_REGISTRY } from "@constants";
import { focusProps } from "@utils/helpers";
import { TagChip } from "@components/ui/TagChip";
import { WidgetBadge } from "@components/ui/WidgetBadge";
import { AnimatedWidgetEntry } from "./AnimatedWidgetEntry";
import { BlankShell } from "./BlankShell";

export function BentoTile({
  tile,
  rect,
  onUpdateTile,
  onGapFill,
  isGapFilling,
  onExpand,
  onSandboxItemDropped,
}) {
  const { isDragging, hotTileId, setHotTileId, endDrag } = useDrag();
  const isHot = hotTileId === tile.id;
  const isBlank = tile.widgets.length === 0;
  const collapsed = rect.collapsed;

  // Handle special "+" tile
  const isAddTile = tile.id === "__add_tile__";

  const [newWidgetIds, setNewWidgetIds] = useState(new Set());
  const prevWidgetCount = useRef(tile.widgets.length);

  useEffect(() => {
    if (tile.widgets.length > prevWidgetCount.current) {
      const newest = tile.widgets[tile.widgets.length - 1];
      setNewWidgetIds((s) => new Set([...Array.from(s), newest.id]));
      const t = setTimeout(
        () =>
          setNewWidgetIds((s) => {
            const next = new Set(s);
            next.delete(newest.id);
            return next;
          }),
        600
      );
      prevWidgetCount.current = tile.widgets.length;
      return () => clearTimeout(t);
    }
    prevWidgetCount.current = tile.widgets.length;
  }, [tile.widgets.length]);

  const [ripple, setRipple] = useState(false);
  const [addTileHovered, setAddTileHovered] = useState(false);
  const [collapsedHovered, setCollapsedHovered] = useState(false);

  // Placement mode: fade non-hot tiles to 30%
  const opacity = isDragging ? (isHot ? 1 : 0.3) : 1;

  // Dynamic shadow and border for hot and add states
  const boxShadow =
    isAddTile && addTileHovered
      ? `0 0 0 1px ${tile.color}60, 0 0 12px ${tile.color}40`
      : collapsed && collapsedHovered
        ? `0 0 0 1px ${tile.color}60, 0 0 12px ${tile.color}40`
        : isHot && isDragging
          ? `0 0 0 2px ${tile.color}, 0 0 24px ${tile.color}40`
          : "none";

  const borderColor =
    isAddTile && addTileHovered
      ? tile.color
      : collapsed && collapsedHovered
        ? tile.color
        : isHot && isDragging
          ? tile.color
          : T.hairline;

  const tileBackground =
    isAddTile && addTileHovered
      ? `${tile.color}05`
      : collapsed && collapsedHovered
        ? `${tile.color}05`
        : T.surface;

  const updateWidget = useCallback(
    (wid, updated) => {
      onUpdateTile({
        ...tile,
        widgets: tile.widgets.map((w) => (w.id === wid ? updated : w)),
      });
    },
    [tile, onUpdateTile]
  );

  const handleDragOver = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = "copy";
      if (hotTileId !== tile.id) {
        console.log("🎯 Hovering over tile:", tile.id);
        setHotTileId(tile.id);
      }
    },
    [tile.id, hotTileId, setHotTileId]
  );

  const handleDragLeave = useCallback(
    (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX;
      const y = e.clientY;

      // Only clear if actually leaving the tile bounds
      if (
        x < rect.left ||
        x >= rect.right ||
        y < rect.top ||
        y >= rect.bottom
      ) {
        console.log("🎯 Left tile:", tile.id);
        setHotTileId(null);
      }
    },
    [tile.id, setHotTileId]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();

      console.log("📦 Drop received on tile:", tile.id);

      const widgetType = e.dataTransfer.getData("widget-type");
      const sandboxRaw = e.dataTransfer.getData("sandbox-item");
      const sandboxItemId = e.dataTransfer.getData("sandbox-item-id");

      // For the "+" tile, only handle widget creation
      if (isAddTile) {
        if (widgetType) {
          onExpand(tile.id); // This will trigger the create modal via the parent callback
        }
        endDrag();
        setHotTileId(null);
        return;
      }

      let nextTile = { ...tile };
      let updated = false;

      if (widgetType) {
        console.log("✅ Adding widget type:", widgetType);
        const wt = WIDGET_REGISTRY[widgetType];
        const defData = {
          task: { tasks: [] },
          resource: { items: [] },
          note: { content: "" },
          calendar: { events: [] },
          mediagrid: { items: [] },
          map: { locations: [] },
        };
        nextTile = {
          ...tile,
          widgets: [
            ...tile.widgets,
            {
              id: `w${Date.now()}`,
              type: widgetType,
              title: wt.label,
              data: defData[widgetType] || {},
              ghosts: [],
            },
          ],
        };
        updated = true;
      }

      if (sandboxRaw) {
        try {
          const item = JSON.parse(sandboxRaw);
          const { type, data, text } = item;

          // Only notes create a brand‑new widget each time
          const shouldCreateNew = type === "note";

          if (shouldCreateNew) {
            // Create a new widget (no merging)
            let newData = { content: text };
            const widgetTitle = WIDGET_REGISTRY.note?.label || "Note";
            const newWidget = {
              id: `w${Date.now()}`,
              type: "note",
              title: widgetTitle,
              data: newData,
              ghosts: [],
            };
            nextTile = {
              ...tile,
              widgets: [...tile.widgets, newWidget],
            };
            updated = true;
          } else {
            // Merge into existing widget of the same type (or create one)
            // Map "link" sandbox type to "resource" widget
            const targetType = type === "link" ? "resource" : type;
            const existingWidget = tile.widgets.find(
              (w) => w.type === targetType
            );

            if (existingWidget) {
              // Append data to existing widget
              let updatedData = { ...existingWidget.data };
              switch (targetType) {
                case "task":
                  updatedData.tasks = [
                    ...(updatedData.tasks || []),
                    { id: `k${Date.now()}`, text, done: false },
                  ];
                  break;
                case "resource":
                  updatedData.items = [
                    ...(updatedData.items || []),
                    {
                      id: `r${Date.now()}`,
                      title:
                        type === "link"
                          ? data?.title || text
                          : data?.title || text,
                      subtitle:
                        type === "link"
                          ? data?.url || text
                          : data?.url || "From sandbox",
                      rating: 0,
                      tag: type === "link" ? "Link" : "Resource",
                    },
                  ];
                  break;
                case "mediagrid":
                  updatedData.items = [
                    ...(updatedData.items || []),
                    ...(data?.items || []),
                  ];
                  break;
                case "calendar":
                  updatedData.events = [
                    ...(updatedData.events || []),
                    {
                      id: `c${Date.now()}`,
                      title: text,
                      date: data?.date || null,
                    },
                  ];
                  break;
                case "map":
                  updatedData.locations = [
                    ...(updatedData.locations || []),
                    {
                      id: `p${Date.now()}`,
                      name: text,
                      coordinates: data?.coordinates || null,
                    },
                  ];
                  break;
                default:
                  console.warn("Unknown type for merging:", targetType);
              }
              nextTile = {
                ...tile,
                widgets: tile.widgets.map((w) =>
                  w.id === existingWidget.id ? { ...w, data: updatedData } : w
                ),
              };
            } else {
              // Create new widget of the target type
              let newData = {};
              switch (targetType) {
                case "task":
                  newData = {
                    tasks: [{ id: `k${Date.now()}`, text, done: false }],
                  };
                  break;
                case "resource":
                  newData = {
                    items: [
                      {
                        id: `r${Date.now()}`,
                        title:
                          type === "link"
                            ? data?.title || text
                            : data?.title || text,
                        subtitle:
                          type === "link"
                            ? data?.url || text
                            : data?.url || "From sandbox",
                        rating: 0,
                        tag: type === "link" ? "Link" : "Resource",
                      },
                    ],
                  };
                  break;
                case "mediagrid":
                  newData = { items: data?.items || [] };
                  break;
                case "calendar":
                  newData = {
                    events: [
                      {
                        id: `c${Date.now()}`,
                        title: text,
                        date: data?.date || null,
                      },
                    ],
                  };
                  break;
                case "map":
                  newData = {
                    locations: [
                      {
                        id: `p${Date.now()}`,
                        name: text,
                        coordinates: data?.coordinates || null,
                      },
                    ],
                  };
                  break;
                default:
                  newData = { items: [{ id: `g${Date.now()}`, text }] };
              }
              const widgetTitle =
                WIDGET_REGISTRY[targetType]?.label ||
                targetType.charAt(0).toUpperCase() + targetType.slice(1);
              nextTile = {
                ...tile,
                widgets: [
                  ...tile.widgets,
                  {
                    id: `w${Date.now()}`,
                    type: targetType,
                    title: widgetTitle,
                    data: newData,
                    ghosts: [],
                  },
                ],
              };
            }
            updated = true;
          }

          if (updated) {
            onUpdateTile(nextTile);
            setRipple(true);
            setTimeout(() => setRipple(false), 500);
          }

          // Remove from sandbox after successful drop
          if (sandboxItemId && onSandboxItemDropped) {
            onSandboxItemDropped(sandboxItemId);
          }
        } catch (err) {
          console.error("Error parsing sandbox item:", err);
        }
      }

      if (updated) {
        console.log("💾 Updating tile state");
        onUpdateTile(nextTile);
        setRipple(true);
        setTimeout(() => setRipple(false), 500);
      }

      endDrag();
      setHotTileId(null);
    },
    [
      tile,
      onUpdateTile,
      endDrag,
      setHotTileId,
      onSandboxItemDropped,
      isAddTile,
      onExpand,
    ]
  );

  return (
    <motion.div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={isAddTile ? undefined : handleDrop}
      onMouseEnter={
        isAddTile
          ? () => setAddTileHovered(true)
          : collapsed
            ? () => setCollapsedHovered(true)
            : undefined
      }
      onMouseLeave={
        isAddTile
          ? () => setAddTileHovered(false)
          : collapsed
            ? () => setCollapsedHovered(false)
            : undefined
      }
      initial={false}
      animate={{
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        opacity: opacity,
      }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 30,
        mass: 0.8,
      }}
      style={{
        position: "absolute",
        background: tileBackground,
        border: `1px solid ${borderColor}`,
        borderRadius: 14,
        boxShadow, // dynamic shadow for hot/add states
        padding: collapsed && !isAddTile ? "10px 16px" : "14px 16px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        cursor: isAddTile || collapsed ? "pointer" : "default",
      }}
    >
      {/* add modified ripple effect when widget drops on collapsed tile*/}
      {ripple && !isAddTile ? (
        collapsed ? (
          <motion.div
            initial={{ opacity: 1, scale: 0.7 }}
            animate={{ opacity: 0, scale: 1.0 }}
            transition={{ duration: 0.5 }}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 10,
              pointerEvents: "auto", // ensure drops are received
              background: `radial-gradient(circle at center, ${T.focus}20 0%, transparent 70%)`,
              backgroundSize: "80% 80%",
            }}
          />
        ) : (
          <motion.div
            initial={{ opacity: 1, scale: 0.7 }}
            animate={{ opacity: 0, scale: 1.2 }}
            transition={{ duration: 0.5 }}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 14,
              pointerEvents: "auto", // ensure drops are received
              background: `radial-gradient(circle at center, ${T.focus}20 0%, transparent 70%)`,
              backgroundSize: "200% 200%",
            }}
          />
        )
      ) : null}
      {/* Special rendering for the "+" New Tile tile */}
      {isAddTile ? (
        collapsed ? (
          // smaller layout when collapsed
          <div
            onClick={() => onExpand(tile.id)}
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              cursor: "pointer",
              color: addTileHovered ? T.secondary : T.muted,
              gap: 4,
              transition: "color 0.2s",
            }}
          >
            <div
              style={{
                fontFamily: "monospace",
                fontSize: 11,
                letterSpacing: "0.08em",
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              + NEW TILE
            </div>
          </div>
        ) : (
          <div
            onClick={() => onExpand(tile.id)}
            onDragOver={(e) => e.preventDefault()}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              cursor: "pointer",
              color: addTileHovered ? T.secondary : T.muted,
              gap: 10,
              transition: "color 0.2s",
            }}
          >
            <span style={{ fontSize: 32, opacity: 0.4 }}>+</span>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "monospace",
                  fontSize: 11,
                  letterSpacing: "0.08em",
                  fontWeight: 700,
                  marginBottom: 4,
                }}
              >
                NEW TILE
              </div>
              <div
                style={{
                  fontFamily: "monospace",
                  fontSize: 9,
                  opacity: 0.6,
                }}
              >
                Click or drag widget
              </div>
            </div>
          </div>
        )
      ) : collapsed ? ( // compact layout when collapsed
        <div
          onClick={() => onExpand(tile.id)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            height: "100%",
            overflow: "hidden",
            transition: "color 0.2s",
          }}
        >
          <span style={{ fontSize: 12, flexShrink: 0 }}>{tile.emoji}</span>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              color: T.secondary,
              fontFamily: "'JetBrains Mono',monospace",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              flex: 1,
              minWidth: 0,
            }}
          >
            {tile.title}
          </span>
          <div
            style={{
              display: "flex",
              gap: 3,
              flexWrap: "nowrap",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {tile.tags.slice(0, 2).map((t) => (
              <TagChip
                key={t}
                tag={t}
                xs
                active={null}
                onClick={null}
                onMouseEnter={null}
                onMouseLeave={null}
                collapsed={collapsed}
              />
            ))}
            {tile.tags.length > 2 && (
              <span
                style={{
                  fontSize: 8,
                  color: T.muted,
                  fontFamily: "monospace",
                  alignSelf: "center",
                }}
              >
                +{tile.tags.length - 2}
              </span>
            )}
          </div>
          {tile.pinned && (
            <span
              style={{
                fontSize: 7.5,
                color: tile.color,
                fontFamily: "monospace",
                letterSpacing: "0.06em",
                flexShrink: 0,
              }}
            >
              ◆
            </span>
          )}
        </div>
      ) : (
        // Full layout when not collapsed
        <>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 14,
              right: 14,
              height: 1.5,
              background: `linear-gradient(90deg, ${tile.color}70, transparent)`,
              opacity: 0.55,
              transition: "opacity 0.3s",
              borderRadius: "0 0 2px 2px",
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              marginBottom: 10,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 7,
                flexShrink: 0,
                background: `${tile.color}14`,
                border: `1px solid ${tile.color}28`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
              }}
            >
              {tile.emoji}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <button
                onClick={() => onExpand(tile.id)}
                title="Expand tile"
                {...focusProps(tile.color)}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  outline: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  width: "100%",
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    fontSize: 13,
                    fontWeight: 800,
                    color: T.primary,
                    fontFamily: "'Syne','JetBrains Mono',monospace",
                    letterSpacing: "0.04em",
                    textAlign: "left",
                    // Truncate title if too long
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {tile.title}
                </h3>
                <span style={{ fontSize: 8, color: T.muted, opacity: 0.6 }}>
                  ↗
                </span>
              </button>
              <div
                style={{
                  display: "flex",
                  gap: 3,
                  marginTop: 4,
                  flexWrap: "wrap",
                }}
              >
                {tile.tags.map((t) => (
                  <TagChip
                    key={t}
                    tag={t}
                    xs
                    active={null}
                    onClick={null}
                    onMouseEnter={null}
                    onMouseLeave={null}
                    collapsed={collapsed}
                  />
                ))}
                {tile.pinned && (
                  <span
                    style={{
                      fontSize: 8.5,
                      color: tile.color,
                      fontFamily: "monospace",
                      padding: "2px 0",
                    }}
                  >
                    ◆
                  </span>
                )}
              </div>
            </div>
            {tile.widgets.length > 0 && (
              <button
                onClick={() => onGapFill(tile.id)}
                disabled={isGapFilling}
                {...focusProps}
                style={{
                  background: T.gold10,
                  border: `1px solid ${T.gold}38`,
                  borderRadius: 6,
                  padding: "3px 8px",
                  color: T.gold,
                  fontSize: 8.5,
                  fontFamily: "monospace",
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  cursor: isGapFilling ? "not-allowed" : "pointer",
                  flexShrink: 0,
                  outline: "none",
                  opacity: isGapFilling ? 0.6 : 1,
                  transition: "background 0.15s, opacity 0.15s",
                }}
                onMouseEnter={(e) => {
                  if (!isGapFilling)
                    e.currentTarget.style.background = T.gold20;
                }}
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = T.gold10)
                }
              >
                {isGapFilling ? "✦ ..." : "✦ GAPS"}
              </button>
            )}
          </div>

          <motion.div
            layout
            style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 10,
              minHeight: 0,
            }}
          >
            {/* change generic widget type name to custom name if exists */}
            {isBlank ? (
              <BlankShell isHot={isHot && isDragging} />
            ) : (
              <AnimatePresence mode="popLayout">
                {tile.widgets.map((widget, idx) => (
                  <motion.div
                    key={widget.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{
                      layout: { type: "spring", stiffness: 300, damping: 30 },
                      opacity: { duration: 0.2 },
                      y: { duration: 0.3 },
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 7,
                        marginBottom: 7,
                      }}
                    >
                      <WidgetBadge type={widget.type} title={widget.title} />
                      {tile.widgets.length > 1 && idx > 0 && (
                        // Separator line between widgets
                        <div
                          style={{ height: 1, flex: 1, background: T.hairline }}
                        />
                      )}
                    </div>
                    <AnimatedWidgetEntry
                      widget={widget}
                      onUpdate={(updated) => updateWidget(widget.id, updated)}
                      isNew={newWidgetIds.has(widget.id)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
