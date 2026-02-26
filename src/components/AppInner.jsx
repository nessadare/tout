import { useState, useCallback, useMemo } from "react";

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
import { BentoTile } from "./tiles/BentoTile";
import { PlacementBanner } from "./modals/PlacementBanner";
import { FABToolbox } from "./modals/FABToolbox";
import { SandboxDrawer } from "./modals/SandboxDrawer";
import { CommandPalette } from "./modals/CommandPalette";
import { CreateTileModal } from "./modals/CreateTileModal";
import { TileExpandedOverlay } from "./modals/TileExpandedOverlay";
import { computeLayout } from "@utils/layoutEngine";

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
  const { gridRef, layout } = useGridLayout(tiles, activeLens);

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
      }),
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
        createTile({ title: `New ${reg.label}`, baseWidget: wt, tags: [] });
      }
      endDrag();
    },
    [createTile, endDrag],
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
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: `${T.base}EC`,
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: `1px solid ${T.hairline}`,
          padding: "16px 32px", // CHANGED from "10px 24px"
          display: "flex",
          alignItems: "center",
          gap: 20, // CHANGED from 16
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexShrink: 0,
          }}
        >
          {" "}
          {/* CHANGED from gap: 10 */}
          <div
            style={{
              width: 38, // CHANGED from 30
              height: 38, // CHANGED from 30
              borderRadius: 10, // CHANGED from 9
              background: `linear-gradient(135deg,${T.gold},${T.violet})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18, // CHANGED from 15
              fontWeight: 900,
              color: T.void,
              fontFamily: "'Syne',sans-serif",
            }}
          >
            T
          </div>
          <div>
            <div
              style={{
                fontSize: 15, // CHANGED from 13
                fontWeight: 900,
                letterSpacing: "0.15em",
                color: T.primary,
                fontFamily: "'Syne',sans-serif",
              }}
            >
              TOUT
            </div>
            <div
              style={{
                fontSize: 8.5, // CHANGED from 7.5
                color: T.muted,
                letterSpacing: "0.08em",
                marginTop: -1,
                fontFamily: "monospace",
              }}
            >
              LIFE OS
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 6, // CHANGED from 5
            flex: 1,
            flexWrap: "wrap",
            padding: "0 16px", // CHANGED from "0 12px"
            alignItems: "center",
          }}
        >
          <button
            onClick={() => setLens([])}
            {...focusProps}
            style={{
              padding: "4px 13px", // CHANGED from "3px 11px"
              borderRadius: 999,
              fontSize: 10.5, // CHANGED from 9.5
              fontFamily: "monospace",
              fontWeight: 800,
              letterSpacing: "0.05em",
              background: activeLens.length === 0 ? T.gold : T.subtle,
              color: activeLens.length === 0 ? T.void : T.secondary,
              border: "none",
              cursor: "pointer",
              outline: "none",
              transition: "background 0.15s, color 0.15s",
            }}
          >
            Everything
          </button>
          {ALL_TAGS.map((tag) => (
            <TagChip
              key={tag}
              tag={tag}
              xs={false} // CHANGED from xs (default was undefined, now explicitly false for larger size)
              active={activeLens.includes(tag)}
              onClick={() =>
                setLens((p) =>
                  p.includes(tag) ? p.filter((t) => t !== tag) : [...p, tag],
                )
              }
            />
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
          {" "}
          {/* CHANGED from gap: 8 */}
          <button
            onClick={() => setCmdOpen(true)}
            {...focusProps}
            style={{
              background: T.surface,
              border: `1px solid ${T.subtle}`,
              borderRadius: 9, // CHANGED from 8
              padding: "8px 14px", // CHANGED from "6px 12px"
              color: T.secondary,
              cursor: "pointer",
              fontSize: 11, // CHANGED from 10
              fontFamily: "monospace",
              outline: "none",
              transition: "border-color 0.15s",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = T.focus;
              e.currentTarget.style.boxShadow = T.focusRing;
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = T.subtle;
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            ⌘K
          </button>
          <button
            onClick={() => setSandboxOpen(true)}
            {...focusProps}
            style={{
              background: T.gold10,
              border: `1px solid ${T.gold}35`,
              borderRadius: 9, // CHANGED from 8
              padding: "8px 16px", // CHANGED from "6px 14px"
              color: T.gold,
              cursor: "pointer",
              fontSize: 10.5, // CHANGED from 9.5
              fontFamily: "monospace",
              fontWeight: 800,
              letterSpacing: "0.06em",
              display: "flex",
              alignItems: "center",
              gap: 7, // CHANGED from 6
              outline: "none",
              transition: "background 0.15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = T.gold20)}
            onMouseLeave={(e) => (e.currentTarget.style.background = T.gold10)}
          >
            ◈ SANDBOX
            {sandbox.length > 0 && (
              <span
                style={{
                  background: T.gold,
                  color: T.void,
                  borderRadius: 999,
                  padding: "2px 7px", // CHANGED from "1px 6px"
                  fontSize: 9.5, // CHANGED from 8.5
                  fontWeight: 900,
                }}
              >
                {sandbox.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Lens status bar */}
      {activeLens.length > 0 && (
        <div
          style={{
            margin: "14px 24px 0",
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
            <TagChip key={t} tag={t} active xs />
          ))}
          <span style={{ fontSize: 9, color: T.muted, marginLeft: 4 }}>
            {(() => {
              const collapsedCount = tiles.filter((tile) => {
                const rect = layout.get(tile.id);
                return rect && rect.collapsed;
              }).length;
              return `${tiles.length - collapsedCount} active · ${collapsedCount} collapsed`;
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
            }}
            onFocus={(e) => (e.currentTarget.style.color = T.primary)}
            onBlur={(e) => (e.currentTarget.style.color = T.muted)}
          >
            Clear ✕
          </button>
        </div>
      )}

      {/* BENTO GRID */}
      <motion.main
        ref={gridRef}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleGridDrop}
        animate={{ height: gridHeight + 100 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        style={{
          position: "relative",
          padding: `18px ${PADDING}px 120px`,
          maxWidth: 1200,
          margin: "0 auto",
          height: gridHeight + 100,
          transition: "height 0.4s cubic-bezier(0.34,1.56,0.64,1)",
        }}
      >
        {tiles.map((tile) => {
          const rect = layout.get(tile.id);
          if (!rect) return null;
          return (
            <BentoTile
              key={tile.id}
              tile={tile}
              rect={rect}
              onUpdateTile={updateTile}
              onGapFill={handleGapFill}
              isGapFilling={gapFillId === tile.id}
              onExpand={setExpandedId}
              onSandboxItemDropped={handleSandboxItemDropped}
            />
          );
        })}

        {/* Add tile slot - use layout engine to position as next tile */}
        {(() => {
          // Create a phantom tile to get its position from the layout engine
          const tilesWithPlaceholder = [
            ...tiles,
            {
              id: "__add_tile_placeholder__",
              w: 1,
              h: 1,
              tags: [],
              pinned: false,
              widgets: [],
              title: "Placeholder",
              emoji: "+",
              color: T.ghost,
            },
          ];

          // Run layout engine with the phantom tile
          const layoutWithPlaceholder = computeLayout(
            tilesWithPlaceholder,
            activeLens,
            containerW,
          );
          const placeholderRect = layoutWithPlaceholder.get(
            "__add_tile_placeholder__",
          );

          if (!placeholderRect) return null;

          return (
            <div
              onClick={() => setCreateOpen(true)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const wt = e.dataTransfer.getData("widget-type");
                if (wt) {
                  const reg = WIDGET_REGISTRY[wt];
                  createTile({
                    title: `New ${reg.label}`,
                    baseWidget: wt,
                    tags: [],
                  });
                }
                endDrag();
              }}
              style={{
                position: "absolute",
                left: placeholderRect.left,
                top: placeholderRect.top,
                width: placeholderRect.width,
                height: placeholderRect.height,
                background: "transparent",
                border: `1.5px dashed ${isDragging ? `${T.focus}50` : T.ghost}`,
                borderRadius: 14,
                padding: "14px 16px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: T.muted,
                gap: 10,
                transition: [
                  "left   0.4s cubic-bezier(0.34,1.56,0.64,1)",
                  "top    0.4s cubic-bezier(0.34,1.56,0.64,1)",
                  "width  0.4s cubic-bezier(0.34,1.56,0.64,1)",
                  "height 0.4s cubic-bezier(0.34,1.56,0.64,1)",
                  "border-color 0.2s",
                  "color 0.2s",
                  "opacity 0.2s",
                  "background 0.2s",
                ].join(", "),
                willChange: "left, top, width, height, opacity",
                opacity: isDragging ? 0.85 : 1,
                boxSizing: "border-box",
              }}
              onMouseEnter={(e) => {
                if (!isDragging) {
                  e.currentTarget.style.borderColor = `${T.focus}60`;
                  e.currentTarget.style.color = T.secondary;
                  e.currentTarget.style.background = `${T.focus}05`;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = isDragging
                  ? `${T.focus}50`
                  : T.ghost;
                e.currentTarget.style.color = T.muted;
                e.currentTarget.style.background = "transparent";
              }}
            >
              {/* Accent line at top */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 14,
                  right: 14,
                  height: 1.5,
                  background: `linear-gradient(90deg, ${T.muted}40, transparent)`,
                  opacity: 0.3,
                  borderRadius: "0 0 2px 2px",
                }}
              />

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
                  NEW MODULE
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
          );
        })()}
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
