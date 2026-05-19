// src/components/tiles/TileExpandedOverlay.jsx
import { useState, useEffect, useCallback } from "react";
import { T, WIDGET_REGISTRY, FONTS } from "@constants";
import { focusProps } from "@utils/helpers";
import { TagChip } from "@components/ui/TagChip";
import { WidgetBadge } from "@components/ui/WidgetBadge";
import { WidgetRenderer } from "@components/widgets/WidgetRenderer";
import { TileEditMenu } from "@components/tiles/TileEditMenu";
import { EditableWidgetTitle } from "@/components/ui/EditableWidgetTitle";
import { overlayStyles as styles } from "./TileExpandedOverlay.styles";
import { WidgetDetailModal } from "@components/modals/WidgetDetailModal";

// ----- Subcomponents -----
const Header = ({
  tile,
  onPinToggle,
  onGapFill,
  isGapFilling,
  onClose,
  onEditMenuToggle,
  showEditMenu,
}) => (
  <div style={styles.header}>
    <div style={styles.emojiBox(tile.color)}>{tile.emoji}</div>
    <div style={styles.titleSection}>
      <h2 style={styles.title}>{tile.title}</h2>
      <div style={styles.tagsContainer}>
        {tile.tags.map((t) => (
          <TagChip key={t} tag={t} xs collapsed={null} />
        ))}
      </div>
    </div>
    <div style={styles.actionButtons}>
      <button
        onClick={onEditMenuToggle}
        {...focusProps}
        style={styles.actionButton(showEditMenu)}
      >
        <span style={{ fontSize: 12 }}>✎</span>
        <span>Edit</span>
      </button>
      <button
        onClick={onPinToggle}
        {...focusProps}
        style={styles.iconButton(tile.pinned)}
      >
        {tile.pinned ? "◆" : "◇"}
      </button>
      <button
        onClick={() => onGapFill(tile.id)}
        disabled={isGapFilling}
        {...focusProps}
        style={styles.gapButton(isGapFilling)}
      >
        {isGapFilling ? "✦ ..." : "Fill Gaps"}
      </button>
      <button onClick={onClose} {...focusProps} style={styles.iconButton()}>
        ✕
      </button>
    </div>
  </div>
);

const WidgetCard = ({
  widget,
  index,
  total,
  onUpdateWidget,
  onMoveWidget,
  onOpenDetail,
}) => {
  const [titleHovered, setTitleHovered] = useState(false);
  const color = WIDGET_REGISTRY[widget.type]?.color || T.gold;

  return (
    <div style={styles.widgetCard}>
      <div style={styles.widgetHeader}>
        <WidgetBadge type={widget.type} title={null} />
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            fontSize: 11,
            fontWeight: 600,
            fontFamily: FONTS.sans,
            color: T.primary,
            cursor: "pointer",
            borderBottom: titleHovered
              ? `1px solid ${T.subtle}`
              : "1px solid transparent",
            transition: "border-color 0.2s ease",
            padding: "0 1px",
          }}
          onMouseEnter={() => setTitleHovered(true)}
          onMouseLeave={() => setTitleHovered(false)}
          onClick={() => onOpenDetail(widget)}
        >
          {widget.title || ""}
          <span
            style={{
              fontSize: 10,
              opacity: titleHovered ? 1 : 0,
              transform: titleHovered ? "scale(1)" : "scale(0.9)",
              transition: "opacity 0.15s, transform 0.15s",
              marginLeft: "2px",
            }}
          >
            ↗
          </span>
        </span>
        <div style={styles.reorderControls}>
          <button
            onClick={() => onMoveWidget(widget.id, -1)}
            disabled={index === 0}
            style={styles.reorderButton(index === 0)}
            onMouseEnter={(e) => {
              if (index !== 0) e.currentTarget.style.color = T.primary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = T.secondary;
            }}
          >
            ▲
          </button>
          <button
            onClick={() => onMoveWidget(widget.id, 1)}
            disabled={index === total - 1}
            style={styles.reorderButton(index === total - 1)}
            onMouseEnter={(e) => {
              if (index !== total - 1) e.currentTarget.style.color = T.primary;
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
        onUpdate={(updated) => onUpdateWidget(widget.id, updated)}
      />
    </div>
  );
};

const EmptyState = () => (
  <div style={styles.emptyState}>
    <span style={styles.emptyIcon}>⊕</span>
    <p style={styles.emptyText}>Drop widgets to begin</p>
  </div>
);

// ----- Main Component -----
export function TileExpandedOverlay({
  tile,
  onClose,
  onUpdate,
  onTileDeleted,
  onGapFill,
  isGapFilling,
  availableTags,
}) {
  const [mounted, setMounted] = useState(false);
  const [showEditMenu, setShowEditMenu] = useState(false);
  const [detailWidget, setDetailWidget] = useState(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePinToggle = useCallback(() => {
    onUpdate({ ...tile, pinned: !tile.pinned });
  }, [tile, onUpdate]);

  const updateWidget = useCallback(
    (wid, updated) => {
      onUpdate({
        ...tile,
        widgets: tile.widgets.map((w) => (w.id === wid ? updated : w)),
      });
    },
    [tile, onUpdate]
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
    [tile, onUpdate]
  );

  const handleCloseEditMenu = useCallback(() => setShowEditMenu(false), []);

  const handleDeleteTile = useCallback(() => {
    onTileDeleted?.(tile.id);
    handleCloseEditMenu();
    onClose();
  }, [tile.id, onTileDeleted, handleCloseEditMenu, onClose]);

  const openDetailModal = (widget) => setDetailWidget(widget);
  const closeDetailModal = () => setDetailWidget(null);

  return (
    <>
      <div onClick={onClose} style={styles.backdrop(mounted)} />
      <div style={styles.container(mounted, tile.color)}>
        {showEditMenu && (
          <TileEditMenu
            tile={tile}
            onClose={handleCloseEditMenu}
            onUpdate={onUpdate}
            onDelete={handleDeleteTile}
            availableTags={availableTags}
          />
        )}
        <div style={styles.topBar(tile.color)} />
        <Header
          tile={tile}
          onPinToggle={handlePinToggle}
          onGapFill={onGapFill}
          isGapFilling={isGapFilling}
          onClose={onClose}
          onEditMenuToggle={() => setShowEditMenu((v) => !v)}
          showEditMenu={showEditMenu}
        />
        <div style={styles.content}>
          {tile.widgets.length === 0 ? (
            <EmptyState />
          ) : (
            tile.widgets.map((widget, index) => (
              <WidgetCard
                key={widget.id}
                widget={widget}
                index={index}
                total={tile.widgets.length}
                onUpdateWidget={updateWidget}
                onMoveWidget={moveWidget}
                onOpenDetail={openDetailModal}
              />
            ))
          )}
        </div>
      </div>
      {detailWidget && (
        <WidgetDetailModal
          widget={detailWidget}
          onClose={closeDetailModal}
          onUpdateWidget={updateWidget}
        />
      )}
    </>
  );
}
