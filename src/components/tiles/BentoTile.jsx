// BentoTile.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDrag } from "@contexts/DragContext";
import { T, WIDGET_REGISTRY, SHADOWS, FONTS } from "@constants";
import { focusProps } from "@utils/helpers";
import { TagChip } from "@components/ui/TagChip";
import { WidgetBadge } from "@components/ui/WidgetBadge";
import { AnimatedWidgetEntry } from "./AnimatedWidgetEntry";
import { BlankShell } from "./BlankShell";
import { styles } from "./BentoTile.styles";
import { WidgetDetailModal } from "@components/modals/WidgetDetailModal";


// ----------------------------------------------------------------------
// Subcomponents
// ----------------------------------------------------------------------

function AddTile({ isCollapsed, onExpand, isHovered }) {
  const content = isCollapsed ? (
    <div style={styles.addTileCollapsed}>
      <div style={styles.addTileLabel}>+ NEW TILE</div>
    </div>
  ) : (
    <div style={styles.addTileExpanded}>
      <span style={styles.addTileIcon}>+</span>
      <div style={styles.addTileText}>
        <div style={styles.addTileLabel}>NEW TILE</div>
        <div style={styles.addTileSubtext}>Click or drag widget</div>
      </div>
    </div>
  );

  return (
    <div onClick={() => onExpand()} style={styles.addTileContainer(isHovered)}>
      {content}
    </div>
  );
}

function CollapsedTile({ tile, onExpand }) {
  return (
    <div onClick={() => onExpand()} style={styles.collapsedContainer}>
      <span style={styles.collapsedEmoji}>{tile.emoji}</span>
      <span style={styles.collapsedTitle}>{tile.title}</span>
      <div style={styles.collapsedTags}>
        {tile.tags.slice(0, 2).map((t) => (
          <TagChip key={t} tag={t} xs active={null} onClick={null} collapsed />
        ))}
        {tile.tags.length > 2 && (
          <span style={styles.collapsedMore}>+{tile.tags.length - 2}</span>
        )}
      </div>
      {tile.pinned && <span style={styles.collapsedPin}>◆</span>}
    </div>
  );
}

function ExpandedHeader({ tile, onExpand, onGapFill, isGapFilling }) {
  return (
    <>
      <div style={styles.headerGradient(tile.color)} />
      <div style={styles.headerRow}>
        <div style={styles.emojiBox(tile.color)}>{tile.emoji}</div>
        <div style={styles.titleSection}>
          <button
            onClick={() => onExpand(tile.id)}
            style={styles.titleButton}
            {...focusProps(tile.color)}
          >
            <h3 style={styles.title}>{tile.title}</h3>
            <span style={styles.expandIcon}>↗</span>
          </button>
          <div style={styles.tagList}>
            {tile.tags.map((t) => (
              <TagChip
                key={t}
                tag={t}
                xs
                active={null}
                onClick={null}
                collapsed
              />
            ))}
            {tile.pinned && <span style={styles.pinIcon}>◆</span>}
          </div>
        </div>
        {tile.widgets.length > 0 && (
          <button
            onClick={() => onGapFill(tile.id)}
            disabled={isGapFilling}
            style={styles.gapButton(isGapFilling)}
            onMouseEnter={(e) =>
              !isGapFilling && (e.currentTarget.style.background = T.gold20)
            }
            onMouseLeave={(e) => (e.currentTarget.style.background = T.gold10)}
          >
            {isGapFilling ? "✦ ..." : "Fill Gaps"}
          </button>
        )}
      </div>
    </>
  );
}

function WidgetList({ widgets, onUpdateWidget, newWidgetIds }) {
  const [detailWidget, setDetailWidget] = useState(null);

  const onOpenDetailModal = (widget) => setDetailWidget(widget);
  const onCloseDetailModal = () => setDetailWidget(null);

  return (
    <>
      <motion.div layout style={styles.widgetList}>
        <AnimatePresence mode="popLayout">
          {widgets.map((widget, idx) => (
            <motion.div
              key={widget.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={styles.widgetTransition}
            >
              <div style={styles.widgetHeader}>
                <WidgetBadge
                  type={widget.type}
                  title={widget.title || null}
                  onClick={() => onOpenDetailModal(widget)}
                />
                {widgets.length > 1 && idx > 0 && (
                  <div style={styles.widgetSeparator} />
                )}
              </div>
              <AnimatedWidgetEntry
                widget={widget}
                onUpdate={(updated) => onUpdateWidget(widget.id, updated)}
                isNew={newWidgetIds.has(widget.id)}
                readOnly={true}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Render the modal when a widget is selected */}
      {detailWidget && (
        <WidgetDetailModal
          widget={detailWidget}
          onClose={onCloseDetailModal}
          onUpdateWidget={(updated) => onUpdateWidget(detailWidget.id, updated)}
        />
      )}
    </>
  );
}
// ----------------------------------------------------------------------
// Sandbox drop handler
// ----------------------------------------------------------------------

function handleSandboxDrop(
  item,
  tile,
  onUpdateTile,
  onSandboxItemDropped,
  sandboxItemId,
  setRipple
) {
  const { type, data, text } = item;
  const shouldCreateNew = type === "note";
  let nextTile;

  if (shouldCreateNew) {
    // Note: always create a new widget
    const newWidget = {
      id: `w${Date.now()}`,
      type: "note",
      title: WIDGET_REGISTRY.note?.label || "Note",
      data: { content: text },
      ghosts: [],
    };
    nextTile = { ...tile, widgets: [...tile.widgets, newWidget] };
  } else {
    // Merge into existing widget of the same type (or create one)
    const targetType = type === "link" ? "resource" : type;
    const existingWidget = tile.widgets.find((w) => w.type === targetType);

    if (existingWidget) {
      // Append to existing
      const updatedData = { ...existingWidget.data };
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
              title: data?.title || text,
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
            { id: `c${Date.now()}`, title: text, date: data?.date || null },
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
      // Create new widget of target type
      let newData;
      switch (targetType) {
        case "task":
          newData = { tasks: [{ id: `k${Date.now()}`, text, done: false }] };
          break;
        case "resource":
          newData = {
            items: [
              {
                id: `r${Date.now()}`,
                title: data?.title || text,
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
              { id: `c${Date.now()}`, title: text, date: data?.date || null },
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
  }

  onUpdateTile(nextTile);
  setRipple(true);
  setTimeout(() => setRipple(false), 500);
  if (sandboxItemId && onSandboxItemDropped)
    onSandboxItemDropped(sandboxItemId);
}

// ----------------------------------------------------------------------
// Main Component
// ----------------------------------------------------------------------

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
  const isAddTile = tile.id === "__add_tile__";

  // New widget animation
  const [newWidgetIds, setNewWidgetIds] = useState(new Set());
  const prevWidgetCount = useRef(tile.widgets.length);

  useEffect(() => {
    if (tile.widgets.length > prevWidgetCount.current) {
      const newest = tile.widgets[tile.widgets.length - 1];
      setNewWidgetIds((prev) => new Set([...prev, newest.id]));
      const timeout = setTimeout(() => {
        setNewWidgetIds((prev) => {
          const next = new Set(prev);
          next.delete(newest.id);
          return next;
        });
      }, 600);
      prevWidgetCount.current = tile.widgets.length;
      return () => clearTimeout(timeout);
    }
    prevWidgetCount.current = tile.widgets.length;
  }, [tile.widgets.length]);

  const [ripple, setRipple] = useState(false);
  const [addTileHovered, setAddTileHovered] = useState(false);
  const [collapsedHovered, setCollapsedHovered] = useState(false);

  const opacity = isDragging ? (isHot ? 1 : 0.3) : 1;
  const boxShadow =
    (isAddTile && addTileHovered) ||
    (collapsed && collapsedHovered) ||
    (isHot && isDragging)
      ? `0 0 0 1px ${tile.color}60, 0 0 12px ${tile.color}40`
      : "none";
  const borderColor =
    (isAddTile && addTileHovered) ||
    (collapsed && collapsedHovered) ||
    (isHot && isDragging)
      ? tile.color
      : T.hairline;
  const tileBackground =
    (isAddTile && addTileHovered) || (collapsed && collapsedHovered)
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
      if (hotTileId !== tile.id) setHotTileId(tile.id);
    },
    [tile.id, hotTileId, setHotTileId]
  );

  const handleDragLeave = useCallback(
    (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const { clientX: x, clientY: y } = e;
      if (
        x < rect.left ||
        x >= rect.right ||
        y < rect.top ||
        y >= rect.bottom
      ) {
        setHotTileId(null);
      }
    },
    [setHotTileId]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();

      const widgetType = e.dataTransfer.getData("widget-type");
      const sandboxRaw = e.dataTransfer.getData("sandbox-item");
      const sandboxItemId = e.dataTransfer.getData("sandbox-item-id");

      if (isAddTile) {
        if (widgetType) onExpand(tile.id);
        endDrag();
        setHotTileId(null);
        return;
      }

      let nextTile = { ...tile };
      let updated = false;

      // Toolbox widget drop
      if (widgetType) {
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

      // Sandbox item drop
      if (sandboxRaw) {
        try {
          const item = JSON.parse(sandboxRaw);
          handleSandboxDrop(
            item,
            tile,
            onUpdateTile,
            onSandboxItemDropped,
            sandboxItemId,
            setRipple
          );
          updated = true;
        } catch (err) {
          console.error("Error parsing sandbox item:", err);
        }
      }

      if (updated && !sandboxRaw) {
        // Avoid double update from sandbox handler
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

  const tileContent = isAddTile ? (
    <AddTile
      isCollapsed={collapsed}
      onExpand={() => onExpand(tile.id)}
      isHovered={addTileHovered}
    />
  ) : collapsed ? (
    <CollapsedTile tile={tile} onExpand={() => onExpand(tile.id)} />
  ) : (
    <>
      <ExpandedHeader
        tile={tile}
        onExpand={onExpand}
        onGapFill={onGapFill}
        isGapFilling={isGapFilling}
      />
      {isBlank ? (
        <BlankShell isHot={isHot && isDragging} />
      ) : (
        <WidgetList
          widgets={tile.widgets}
          onUpdateWidget={updateWidget}
          newWidgetIds={newWidgetIds}
        />
      )}
    </>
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
        opacity,
      }}
      transition={{ type: "spring", stiffness: 300, damping: 30, mass: 0.8 }}
      style={{
        position: "absolute",
        background: tileBackground,
        border: `1px solid ${borderColor}`,
        borderRadius: 20,
        boxShadow: boxShadow !== "none" ? boxShadow : SHADOWS.tile,
        padding: collapsed && !isAddTile ? "12px 16px" : "20px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        cursor: isAddTile || collapsed ? "pointer" : "default",
      }}
    >
      {ripple && !isAddTile && (
        <motion.div
          initial={{ opacity: 1, scale: 0.7 }}
          animate={{ opacity: 0, scale: collapsed ? 1.0 : 1.2 }}
          transition={{ duration: 0.5 }}
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 20,
            pointerEvents: "none",
            background: `radial-gradient(circle at center, ${tile.color}20 0%, transparent 70%)`,
            backgroundSize: collapsed ? "80% 80%" : "200% 200%",
          }}
        />
      )}
      {tileContent}
    </motion.div>
  );
}
