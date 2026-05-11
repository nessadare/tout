import { useState, useCallback, useMemo, useRef, act } from "react";

import { useDrag } from "@contexts/DragContext";
import { useGridLayout } from "@hooks/useGridLayout";
import { useKeyboardShortcuts } from "@hooks/useKeyboardShortcuts";
import { motion, AnimatePresence } from "framer-motion";
import {
  T,
  WIDGET_REGISTRY,
  ALL_TAGS,
  COLS,
  COL_GAP,
  ROW_GAP,
  EXPANDED_H,
  PADDING,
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

export function AppInner() {
  const [tiles, setTiles] = useState(SEED_TILES);
  const [sandbox, setSandbox] = useState(SEED_SANDBOX);
  const [activeLens, setLens] = useState([]);
  const [gapFillId, setGapFillId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const { isDragging, dragType, endDrag } = useDrag();

  // Add virtual "+" tile to tiles for layout calculation
  const tilesWithAddButton = useMemo(() => {
    return [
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
    ];
  }, [tiles]);

  // show a placeholder while dragging a widget over the grid
  const placeholderFlag = isDragging && dragType === "widget";
  const { gridRef, layout } = useGridLayout(
    tilesWithAddButton,
    activeLens,
    placeholderFlag
  );
  const gridHeight = layout.get("__height__")?.height || 600;

  // Keyboard shortcuts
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

  // only create tile if widget dropped on add tile, not on nothing/grid

  const handleGridDrop = useCallback(
    (e) => {
      e.preventDefault();
      const wt = e.dataTransfer.getData("widget-type");
      if (wt) {
        const reg = WIDGET_REGISTRY[wt];
          createTile({ title: `New ${reg.label}`, baseWidget: wt, tags: activeLens });
        }
        endDrag();
      
    },
    // dependencies allow us to use the latest values of createTile, endDrag, and activeLens without causing unnecessary re-renders
    [createTile, endDrag, activeLens]
  );

  const handleSandboxItemDropped = useCallback((itemId) => {
    console.log("🗑️ AppInner: Removing sandbox item:", itemId);
    setSandbox((p) => p.filter((s) => s.id !== itemId));
  }, []);

  // Compute container width for "add tile" slot positioning
  const containerW = gridRef.current?.offsetWidth || 900;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: T.base,
        color: T.primary,
        fontFamily: "'JetBrains Mono','Courier New',monospace",
      }}
    >
      <PlacementBanner isDragging={isDragging} dragType={dragType} />

      {/* TOP NAV */}
      <Navbar
        activeLens={activeLens}
        setLens={setLens}
        setCmdOpen={setCmdOpen}
        setSandboxOpen={setSandboxOpen}
        sandbox={sandbox}
        tiles={tiles} // new
        setTiles={setTiles} // new
        setSandbox={setSandbox} // new
      />

      {/* Lens status bar */}
      {/* Only show when a lens is active, or if there are filtered items (to avoid empty state confusion)*/}
      {activeLens.length > 0 && (
        <div
          style={{
            margin: "14px 24px",
            padding: "6px 13px",
            background: T.gold10,
            border: `1px solid ${T.gold}18`,
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            gap: 7,
          }}
        >
          <span
            style={{
              fontSize: 9,
              color: T.gold,
              fontFamily: "monospace",
              letterSpacing: "0.06em",
              flexShrink: 0,
            }}
          >
            ◎ LENS
          </span>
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
          <span style={{ fontSize: 9, color: T.muted, marginLeft: 4 }}>
            {(() => {
              const filteredCount = tiles.filter((tile) => {
                if (!activeLens || activeLens.length === 0) return true;
                if (tile.pinned) return true;
                return tile.tags.some((t) => activeLens.includes(t));
              }).length;
              return `${filteredCount} tiles active · ${tiles.length - filteredCount} filtered`;
            })()}
          </span>
          <button
            onClick={() => setLens([])}
            {...focusProps}
            style={{
              marginLeft: "auto",
              background: "none",
              border: "none",
              color: T.muted,
              cursor: "pointer",
              fontSize: 10,
              outline: "none",
              flexShrink: 0,
              fontFamily: "monospace",
            }}
            onFocus={(e) => (e.currentTarget.style.color = T.primary)}
            onBlur={(e) => (e.currentTarget.style.color = T.muted)}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            Clear ✕
          </button>
        </div>
      )}

      {/* BENTO GRID - Absolute positioning with smart packing */}
      <motion.main
        ref={gridRef}
        animate={{ height: gridHeight + 100 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        style={{
          position: "relative",
          padding: `18px ${PADDING}px 120px`,
          maxWidth: 1400,
          margin: "0 auto",
          height: gridHeight + 100,
          transition: "height 0.4s cubic-bezier(0.34,1.56,0.64,1)",
        }}
      >
        {/* render placeholder if layout engine calculated one */}
        {layout.get("__add_tile_placeholder__") && (
          <motion.div
            style={{
              position: "absolute",
              left: layout.get("__add_tile_placeholder__")?.left,
              top: layout.get("__add_tile_placeholder__")?.top,
              width: layout.get("__add_tile_placeholder__")?.width,
              height: layout.get("__add_tile_placeholder__")?.height,
              // background: T.gold10,
              // border: `2px dashed ${T.gold}`,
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
                onUpdateTile={
                  tile.id === "__add_tile__" ? undefined : updateTile
                }
                onGapFill={
                  tile.id === "__add_tile__" ? undefined : handleGapFill
                }
                isGapFilling={gapFillId === tile.id}
                onExpand={
                  tile.id === "__add_tile__"
                    ? () => setCreateOpen(true)
                    : setExpandedId
                }
                onSandboxItemDropped={handleSandboxItemDropped}
              />
            </div>
          );
        })}
      </motion.main>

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
        />
      )}

      <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=JetBrains+Mono:wght@400;600;700&display=swap');

      html, body {
        margin: 0;
        padding: 0;
      }
      
      body {
        background: ${T.base};
      }

      [draggable="true"] {
        cursor: grab;
        user-select: none;
        -webkit-user-select: none;
      }
      
      [draggable="true"]:active {
        cursor: grabbing;
      }

      * { box-sizing: border-box; }
      *:focus { outline: none; }

      ::-webkit-scrollbar { width:3px; height:3px; }
      ::-webkit-scrollbar-track { background:transparent; }
      ::-webkit-scrollbar-thumb { background:${T.subtle}; border-radius:2px; }

      input::placeholder, textarea::placeholder { color:${T.muted}; }

      [draggable="true"] { user-select:none; -webkit-user-select:none; }

      @keyframes cmdIn {
        from { opacity:0; transform:translateY(-6px) scale(0.98); }
        to   { opacity:1; transform:translateY(0) scale(1); }
      }

      @keyframes rippleIn {
        0%   { opacity:1; transform:scale(0.7); }
        100% { opacity:0; transform:scale(1.1); }
      }
    `}</style>
    </div>
  );
}
