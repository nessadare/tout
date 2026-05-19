// src/components/AppInner.jsx
import { useState, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDrag } from "@contexts/DragContext";
import { useGridLayout } from "@hooks/useGridLayout";
import { useKeyboardShortcuts } from "@hooks/useKeyboardShortcuts";
import {
  T,
  WIDGET_REGISTRY,
  ALL_TAGS,
  COLS,
  COL_GAP,
  ROW_GAP,
  EXPANDED_H,
  PADDING,
  FONTS,
} from "@constants";
import { SEED_TILES, SEED_SANDBOX } from "@data/seed";
import { focusProps } from "@utils/helpers";
import { TagChip } from "./ui/TagChip";
import { Navbar } from "./ui/Navbar";
import { BentoTile } from "./tiles/BentoTile";
import { PlacementBanner } from "./modals/PlacementBanner";
import { FABToolbox } from "./modals/FABToolbox";
import { SandboxDrawer } from "./modals/SandboxDrawer";
import { CommandPalette } from "./modals/CommandPalette";
import { CreateTileModal } from "./modals/CreateTileModal";
import { TileExpandedOverlay } from "./modals/TileExpandedOverlay";
import { appStyles as styles } from "./AppInner.styles";
import { useLensManager } from "@hooks/useLensManager";

// ----- Subcomponent: Lens Status Bar -----
const LensStatusBar = ({ activeLens, setLens, tiles }) => {
  if (activeLens.length === 0) return null;

  const filteredCount = tiles.filter((tile) => {
    if (!activeLens || activeLens.length === 0) return true;
    if (tile.pinned) return true;
    return tile.tags.some((t) => activeLens.includes(t));
  }).length;

  return (
    <div style={styles.lensBar}>
      <span style={styles.lensIndicator}>◎ Active lenses</span>
      {activeLens.map((t) => (
        <TagChip
          key={t}
          tag={t}
          active
          onClick={() => setLens((p) => p.filter((l) => l !== t))}
          xs
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          collapsed={null}
        />
      ))}
      <span style={styles.lensStats}>
        {filteredCount} tiles active · {tiles.length - filteredCount} filtered
      </span>
      <button
        onClick={() => setLens([])}
        {...focusProps}
        style={styles.clearButton}
        onFocus={(e) => (e.currentTarget.style.color = T.primary)}
        onBlur={(e) => (e.currentTarget.style.color = T.muted)}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
        onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
      >
        Clear ✕
      </button>
    </div>
  );
};

// ----- Main Component -----
export function AppInner() {
  const [tiles, setTiles] = useState(SEED_TILES);
  const [sandbox, setSandbox] = useState(SEED_SANDBOX);
  const [activeLens, setLens] = useState([]);
  const [gapFillId, setGapFillId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailWidget, setDetailWidget] = useState(null);

  const openDetailModal = (widget) => setDetailWidget(widget);
  const closeDetailModal = () => setDetailWidget(null);
  const { isDragging, dragType, endDrag } = useDrag();

  // Add virtual "+" tile for layout
  const tilesWithAddButton = useMemo(
    () => [
      ...tiles,
      {
        id: "__add_tile__",
        title: "+ New Tile",
        emoji: "+",
        color: T.ghost,
        tags: [],
        pinned: false,
        w: 1,
        h: 1,
        widgets: [],
      },
    ],
    [tiles]
  );

  const placeholderFlag = isDragging && dragType === "widget";
  const { gridRef, layout } = useGridLayout(
    tilesWithAddButton,
    activeLens,
    placeholderFlag
  );
  const gridHeight = layout.get("__height__")?.height || 600;

  useKeyboardShortcuts({
    onCommandPalette: () => setCmdOpen(true),
    onEscape: () => {
      setCmdOpen(false);
      setSandboxOpen(false);
      setCreateOpen(false);
      setExpandedId(null);
    },
    onSandbox: () => setSandboxOpen(true),
  });

  const updateTile = useCallback((updated) => {
    setTiles((p) => p.map((t) => (t.id === updated.id ? updated : t)));
  }, []);

  const handleGapFill = useCallback(async (tileId) => {
    setGapFillId(tileId);
    await new Promise((r) => setTimeout(r, 1400));
    setTiles((p) =>
      p.map((tile) => {
        if (tile.id !== tileId) return tile;
        return {
          ...tile,
          widgets: tile.widgets.map((w, i) => {
            if (i !== 0) return w;
            const news = [
              {
                id: `g${Date.now()}a`,
                text: "Block 90-min focus session for this module",
                rationale: "Tasks suggest deep work — a block aids flow.",
                status: "proposed",
              },
              {
                id: `g${Date.now()}b`,
                text: "Cross-check sandbox for unlinked items",
                rationale: "Sandbox has matching-tag items not yet linked.",
                status: "proposed",
              },
            ];
            const existing = (w.ghosts || []).map((g) => g.text);
            return {
              ...w,
              ghosts: [
                ...(w.ghosts || []),
                ...news.filter((n) => !existing.includes(n.text)),
              ],
            };
          }),
        };
      })
    );
    setGapFillId(null);
  }, []);

  const createTile = useCallback(({ title, baseWidget, tags }) => {
    const palette = [T.violet, T.rose, T.teal, T.lime, T.sky, T.amber, T.gold];
    const emojis = ["◈", "⬡", "◉", "∎", "⟁", "✦", "∑", "◆"];
    const wt = WIDGET_REGISTRY[baseWidget];
    const defData = {
      task: { tasks: [] },
      resource: { items: [] },
      note: { content: "" },
      calendar: { events: [] },
      mediagrid: { items: [] },
      map: { locations: [] },
    };
    setTiles((p) => [
      ...p,
      {
        id: `t${Date.now()}`,
        title,
        tags,
        pinned: false,
        emoji: emojis[p.length % emojis.length],
        color: palette[p.length % palette.length],
        w: 1,
        h: 1,
        widgets: baseWidget
          ? [
              {
                id: `w${Date.now()}`,
                type: baseWidget,
                title: wt?.label || "",
                data: defData[baseWidget] || {},
                ghosts: [],
              },
            ]
          : [],
      },
    ]);
  }, []);

  const createBlankTile = useCallback(() => {
    const palette = [T.violet, T.rose, T.teal, T.lime, T.sky, T.amber];
    setTiles((p) => [
      ...p,
      {
        id: `t${Date.now()}`,
        title: "Untitled",
        emoji: "∎",
        color: palette[p.length % palette.length],
        tags: [],
        pinned: false,
        w: 1,
        h: 1,
        widgets: [],
      },
    ]);
  }, []);

  const expandedTile = tiles.find((t) => t.id === expandedId);

  const handleGridDrop = useCallback(
    (e) => {
      e.preventDefault();
      const wt = e.dataTransfer.getData("widget-type");
      if (wt) {
        const reg = WIDGET_REGISTRY[wt];
        createTile({
          title: `New ${reg.label}`,
          baseWidget: wt,
          tags: activeLens,
        });
      }
      endDrag();
    },
    [createTile, endDrag, activeLens]
  );

  const handleSandboxItemDropped = useCallback((itemId) => {
    console.log("🗑️ AppInner: Removing sandbox item:", itemId);
    setSandbox((p) => p.filter((s) => s.id !== itemId));
  }, []);

  const initialLenses = useMemo(
    () => [
      {
        id: "everything",
        name: "Everything",
        deletable: false,
        renameable: false,
      },
      ...ALL_TAGS.map((tag, idx) => ({
        id: `tag-${idx}`,
        name: tag,
        deletable: true,
        renameable: true,
      })),
    ],
    []
  );

  const {
    lenses,
    isEditing: isEditingLenses,
    renamingId,
    renameValue,
    setRenameValue,
    dragOverIndex,
    draggedId,
    handleEditToggle,
    handleStartRename,
    handleConfirmRename,
    handleDeleteLens,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleLensClick,
    handleAddLens,
  } = useLensManager(initialLenses, activeLens, setLens, setTiles, setSandbox);

  // Derive available tags (all lenses except "Everything")
  const availableTags = lenses
    .filter((l) => l.name !== "Everything")
    .map((l) => l.name);

  return (
    <div style={styles.container}>
      <PlacementBanner isDragging={isDragging} dragType={dragType} />

      <Navbar
        activeLens={activeLens}
        setLens={setLens}
        setCmdOpen={setCmdOpen}
        setSandboxOpen={setSandboxOpen}
        sandbox={sandbox}
        tiles={tiles}
        setTiles={setTiles}
        setSandbox={setSandbox}
        // new lens props
        lenses={lenses}
        isEditingLenses={isEditingLenses}
        renamingId={renamingId}
        renameValue={renameValue}
        setRenameValue={setRenameValue}
        dragOverIndex={dragOverIndex}
        draggedId={draggedId}
        onEditToggle={handleEditToggle}
        onStartRename={handleStartRename}
        onConfirmRename={handleConfirmRename}
        onDeleteLens={handleDeleteLens}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onLensClick={handleLensClick}
        onAddLens={handleAddLens}
      />

      <LensStatusBar activeLens={activeLens} setLens={setLens} tiles={tiles} />
      <div style={{ marginTop: activeLens.length === 0 ? 24 : 0 }}>
        <motion.main
          ref={gridRef}
          animate={{ height: gridHeight + 100 }}
          transition={{ type: "spring", stiffness: 200, damping: 25 }}
          style={styles.gridMain}
        >
          {layout.get("__add_tile_placeholder__") && (
            <motion.div
              style={{
                position: "absolute",
                left: layout.get("__add_tile_placeholder__")?.left,
                top: layout.get("__add_tile_placeholder__")?.top,
                width: layout.get("__add_tile_placeholder__")?.width,
                height: layout.get("__add_tile_placeholder__")?.height,
                borderRadius: 14,
                pointerEvents: "none",
                zIndex: 5,
              }}
            />
          )}

          {tilesWithAddButton.map((tile) => {
            const rect = layout.get(tile.id);
            if (!rect) return null;
            const isAddTile = tile.id === "__add_tile__";

            return (
              <div
                key={tile.id}
                onDragOver={isAddTile ? handleGridDrop : undefined}
                onDragLeave={isAddTile ? (e) => e.preventDefault() : undefined}
                onDrop={isAddTile ? handleGridDrop : undefined}
              >
                <BentoTile
                  tile={tile}
                  rect={rect}
                  onUpdateTile={isAddTile ? undefined : updateTile}
                  onGapFill={isAddTile ? undefined : handleGapFill}
                  isGapFilling={gapFillId === tile.id}
                  onExpand={
                    isAddTile ? () => setCreateOpen(true) : setExpandedId
                  }
                  onSandboxItemDropped={handleSandboxItemDropped}
                />
              </div>
            );
          })}
        </motion.main>
      </div>

      <FABToolbox onCreateBlankTile={createBlankTile} />
      <SandboxDrawer
        open={sandboxOpen}
        items={sandbox}
        onAddItem={(item) => setSandbox((p) => [item, ...p])}
        onRemoveItem={(id) => setSandbox((p) => p.filter((s) => s.id !== id))}
        onClose={() => setSandboxOpen(false)}
      />
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onCreateTile={() => setCreateOpen(true)}
        onSetLens={setLens}
      />
      <CreateTileModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={createTile}
        availableTags={availableTags}
      />

      {expandedId && expandedTile && (
        <TileExpandedOverlay
          tile={expandedTile}
          onClose={() => setExpandedId(null)}
          onUpdate={updateTile}
          onTileDeleted={(tileId) => {
            setTiles((p) => p.filter((t) => t.id !== tileId));
            setExpandedId(null);
          }}
          onGapFill={handleGapFill}
          isGapFilling={gapFillId === expandedId}
          availableTags={availableTags}
        />
      )}

      {detailWidget && (
        <WidgetDetailModal
          widget={detailWidget}
          onClose={closeDetailModal}
          onUpdateWidget={(widgetId, updated) => {
            // update the widget in the tiles state
            setTiles((prev) =>
              prev.map((tile) => ({
                ...tile,
                widgets: tile.widgets.map((w) =>
                  w.id === widgetId ? updated : w
                ),
              }))
            );
          }}
        />
      )}
      <style>{`
  @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&family=JetBrains+Mono:wght@400;500;600&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap');

  * {
    box-sizing: border-box;
  }

  html, body {
    margin: 0;
    padding: 0;
    background: ${T.base};
  }

  body {
    font-family: ${FONTS.sans};
    color: ${T.primary};
    line-height: 1.5;
  }

  /* Keep monospace for tags, labels, small metadata */
  .mono, .tag, .label, .stats, button, .chip {
    font-family: 'JetBrains Mono', monospace;
  }

  /* Override all-caps for regular text */
  h1, h2, h3, h4, p, div:not(.mono) {
    text-transform: none;
  }

/* Scrollbar – subtle and only appears on hover */
::-webkit-scrollbar {
  width: 3px;
  height: 3px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: ${T.hairline};      /* softer than T.muted */
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: ${T.muted};         /* slightly more visible on hover */
}

/* Firefox scrollbar – thin and matches */
* {
  scrollbar-width: thin;
  scrollbar-color: ${T.hairline} transparent;
}

  /* Drag & drop */
  [draggable="true"] {
    cursor: grab;
    user-select: none;
  }
  [draggable="true"]:active {
    cursor: grabbing;
  }

  // /* Focus ring (gold) */
  // *:focus-visible {
  //   outline: none;
  //   box-shadow: 0 0 0 2px ${T.gold};
  // }
`}</style>
    </div>
  );
}
