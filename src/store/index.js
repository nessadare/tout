import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_TILES, SEED_SANDBOX } from "@data/seed";

// Backend-ready structure - matches expected DB schema
const useToutStore = create(
  persist(
    (set, get) => ({
      // ═══════════════════════════════════════════════════════
      // TILES
      // ═══════════════════════════════════════════════════════
      tiles: SEED_TILES,

      updateTile: (tileId, updates) =>
        set((state) => ({
          tiles: state.tiles.map((t) =>
            t.id === tileId ? { ...t, ...updates } : t,
          ),
        })),

      deleteTile: (tileId) =>
        set((state) => ({
          tiles: state.tiles.filter((t) => t.id !== tileId),
        })),

      createTile: (tileData) =>
        set((state) => ({
          tiles: [
            ...state.tiles,
            {
              id: `t${Date.now()}`,
              title: "Untitled",
              emoji: "∎",
              color: "#7B68EE",
              tags: [],
              pinned: false,
              w: 1,
              h: 1,
              widgets: [],
              ...tileData,
              createdAt: new Date().toISOString(), // Backend field
              updatedAt: new Date().toISOString(), // Backend field
            },
          ],
        })),

      resizeTile: (tileId, w, h) =>
        set((state) => ({
          tiles: state.tiles.map((t) =>
            t.id === tileId
              ? { ...t, w, h, updatedAt: new Date().toISOString() }
              : t,
          ),
        })),

      togglePinTile: (tileId) =>
        set((state) => ({
          tiles: state.tiles.map((t) =>
            t.id === tileId
              ? { ...t, pinned: !t.pinned, updatedAt: new Date().toISOString() }
              : t,
          ),
        })),

      // ═══════════════════════════════════════════════════════
      // WIDGETS
      // ═══════════════════════════════════════════════════════
      addWidget: (tileId, widgetData) =>
        set((state) => ({
          tiles: state.tiles.map((t) =>
            t.id === tileId
              ? {
                  ...t,
                  widgets: [
                    ...t.widgets,
                    {
                      id: `w${Date.now()}`,
                      title: "",
                      size: "medium", // small | medium | large
                      ...widgetData,
                      createdAt: new Date().toISOString(),
                    },
                  ],
                  updatedAt: new Date().toISOString(),
                }
              : t,
          ),
        })),

      updateWidget: (tileId, widgetId, updates) =>
        set((state) => ({
          tiles: state.tiles.map((t) =>
            t.id === tileId
              ? {
                  ...t,
                  widgets: t.widgets.map((w) =>
                    w.id === widgetId ? { ...w, ...updates } : w,
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : t,
          ),
        })),

      deleteWidget: (tileId, widgetId) =>
        set((state) => ({
          tiles: state.tiles.map((t) =>
            t.id === tileId
              ? {
                  ...t,
                  widgets: t.widgets.filter((w) => w.id !== widgetId),
                  updatedAt: new Date().toISOString(),
                }
              : t,
          ),
        })),

      // ═══════════════════════════════════════════════════════
      // LENSES
      // ═══════════════════════════════════════════════════════
      // Update the initial lenses to use tags instead of tileIds
      lenses: [
        {
          id: "l1",
          name: "Study",
          tags: ["Study", "Deep-Work"], // Changed from tileIds
          color: "#7B68EE",
          icon: "📚",
        },
        {
          id: "l2",
          name: "Work",
          tags: ["Work", "Today"],
          color: "#D4824A",
          icon: "💼",
        },
        {
          id: "l3",
          name: "Personal",
          tags: ["Personal", "Creative"],
          color: "#38B8B0",
          icon: "🏠",
        },
        {
          id: "l4",
          name: "Health",
          tags: ["Health", "Today"],
          color: "#6DBB57",
          icon: "💪",
        },
      ],

      // Update toggleTileInLens to work with tags
      toggleTileInLens: (lensId, tileId) =>
        set((state) => {
          const tile = state.tiles.find((t) => t.id === tileId);
          if (!tile) return state;

          return {
            lenses: state.lenses.map((l) =>
              l.id === lensId
                ? {
                    ...l,
                    // Toggle tile's tags in/out of lens
                    tags: tile.tags.some((tag) => l.tags.includes(tag))
                      ? l.tags.filter((tag) => !tile.tags.includes(tag))
                      : [...new Set([...l.tags, ...tile.tags])], // Use Set to avoid duplicates
                  }
                : l,
            ),
          };
        }),

      // Add helper to check if tile matches active lens
      isTileInActiveLens: (tileId) => {
        const state = get();
        if (!state.activeLensId) return true; // No lens = show all

        const tile = state.tiles.find((t) => t.id === tileId);
        if (!tile) return false;
        if (tile.pinned) return true; // Pinned tiles always visible

        const lens = state.lenses.find((l) => l.id === state.activeLensId);
        if (!lens) return true;

        // Check if tile has any tags that match the lens
        return tile.tags.some((tag) => lens.tags.includes(tag));
      },

      activeLensId: null,
      lensEditMode: false,

      setActiveLens: (lensId) => set({ activeLensId: lensId }),

      toggleLensEditMode: () =>
        set((state) => ({ lensEditMode: !state.lensEditMode })),

      createLens: (lensData) =>
        set((state) => ({
          lenses: [
            ...state.lenses,
            {
              id: `l${Date.now()}`,
              name: "New Lens",
              tileIds: [],
              color: "#7B68EE",
              icon: "◎",
              ...lensData,
            },
          ],
        })),

      updateLens: (lensId, updates) =>
        set((state) => ({
          lenses: state.lenses.map((l) =>
            l.id === lensId ? { ...l, ...updates } : l,
          ),
        })),

      deleteLens: (lensId) =>
        set((state) => ({
          lenses: state.lenses.filter((l) => l.id !== lensId),
          activeLensId:
            state.activeLensId === lensId ? null : state.activeLensId,
        })),

      toggleTileInLens: (lensId, tileId) =>
        set((state) => ({
          lenses: state.lenses.map((l) =>
            l.id === lensId
              ? {
                  ...l,
                  tileIds: l.tileIds.includes(tileId)
                    ? l.tileIds.filter((id) => id !== tileId)
                    : [...l.tileIds, tileId],
                }
              : l,
          ),
        })),

      // ═══════════════════════════════════════════════════════
      // SANDBOX
      // ═══════════════════════════════════════════════════════
      sandbox: SEED_SANDBOX,

      addSandboxItem: (item) =>
        set((state) => ({
          sandbox: [
            {
              id: `s${Date.now()}`,
              text: "",
              type: "note",
              tags: [],
              description: "",
              ...item,
              createdAt: new Date().toISOString(),
            },
            ...state.sandbox,
          ],
        })),

      updateSandboxItem: (itemId, updates) =>
        set((state) => ({
          sandbox: state.sandbox.map((s) =>
            s.id === itemId ? { ...s, ...updates } : s,
          ),
        })),

      removeSandboxItem: (itemId) =>
        set((state) => ({
          sandbox: state.sandbox.filter((s) => s.id !== itemId),
        })),

      reorderSandbox: (startIndex, endIndex) =>
        set((state) => {
          const result = Array.from(state.sandbox);
          const [removed] = result.splice(startIndex, 1);
          result.splice(endIndex, 0, removed);
          return { sandbox: result };
        }),

      // ═══════════════════════════════════════════════════════
      // UI STATE
      // ═══════════════════════════════════════════════════════
      expandedWidgetId: null,
      commandPaletteOpen: false,

      setExpandedWidget: (widgetId) => set({ expandedWidgetId: widgetId }),

      toggleCommandPalette: () =>
        set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),

      // ═══════════════════════════════════════════════════════
      // SEARCH
      // ═══════════════════════════════════════════════════════
      searchQuery: "",

      setSearchQuery: (query) => set({ searchQuery: query }),

      searchAllContent: () => {
        const state = get();
        const query = state.searchQuery.toLowerCase();
        const results = [];

        // Search tiles
        state.tiles.forEach((tile) => {
          if (tile.title.toLowerCase().includes(query)) {
            results.push({ type: "tile", id: tile.id, title: tile.title });
          }

          // Search widgets
          tile.widgets.forEach((widget) => {
            if (
              widget.type === "note" &&
              widget.data.content?.toLowerCase().includes(query)
            ) {
              results.push({
                type: "widget",
                tileId: tile.id,
                widgetId: widget.id,
                title: `${tile.title} - Note`,
              });
            }
            if (widget.type === "task") {
              widget.data.tasks?.forEach((task) => {
                if (task.text.toLowerCase().includes(query)) {
                  results.push({
                    type: "task",
                    tileId: tile.id,
                    widgetId: widget.id,
                    taskId: task.id,
                    title: task.text,
                  });
                }
              });
            }
          });
        });

        // Search sandbox
        state.sandbox.forEach((item) => {
          if (item.text.toLowerCase().includes(query)) {
            results.push({ type: "sandbox", id: item.id, title: item.text });
          }
        });

        return results;
      },
    }),
    {
      name: "tout-storage",
      version: 1,
    },
  ),
);

export default useToutStore;