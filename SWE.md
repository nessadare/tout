# SWE.md — TOUT Architecture & Development Guide

This document provides a comprehensive technical overview of the TOUT codebase. It's designed for developers who need to understand, modify, and extend the system.

---

## Table of Contents

1. [High-Level Architecture](#high-level-architecture)
2. [Data Structures](#data-structures)
3. [Core Components](#core-components)
4. [State Management](#state-management)
5. [Layout Engine](#layout-engine)
6. [Hooks & Utilities](#hooks--utilities)
7. [Design System](#design-system)
8. [Key Algorithms](#key-algorithms)
9. [Data Flow](#data-flow)
10. [Common Tasks](#common-tasks)
11. [Performance Considerations](#performance-considerations)
12. [Testing Strategy](#testing-strategy)

---

## High-Level Architecture

TOUT is a **React + Vite** application with the following architectural layers:

```
┌─────────────────────────────────────────┐
│         UI Layer (React Components)       │
│  - Tiles, Widgets, Modals, UI Elements   │
└────────────────────┬────────────────────┘
                     │
┌────────────────────▼────────────────────┐
│    State Management & Context            │
│  - AppInner (local state)                │
│  - DragContext (drag-drop state)         │
│  - Zustand Store (prepared for backend)  │
└────────────────────┬────────────────────┘
                     │
┌────────────────────▼────────────────────┐
│    Hooks & Utilities                     │
│  - useGridLayout (layout calculations)   │
│  - useKeyboardShortcuts                  │
│  - Layout Engine (packing algorithm)     │
└────────────────────┬────────────────────┘
                     │
┌────────────────────▼────────────────────┐
│    Data & Constants                      │
│  - Seed data (SEED_TILES, SEED_SANDBOX) │
│  - Design tokens & configuration         │
└─────────────────────────────────────────┘
```

### Key Principles

- **Component-driven**: Each feature is an isolated, reusable component
- **Composition over inheritance**: Tiles contain widgets; widgets are composable
- **Absolute positioning with smart layout**: CSS Grid avoided; custom packing algorithm used
- **Functional, immutable state**: All state updates create new objects
- **Animation-first**: Framer Motion animations on every interactive element

---

## Data Structures

### The Tile Object

A **Tile** is the fundamental unit in TOUT. It's a container that holds:

```javascript
{
  // Identification
  id: string,              // Unique ID (e.g., "t1234567890")

  // Display
  title: string,           // "Discrete Math"
  emoji: string,           // "∑" - visual identifier
  color: string,           // Color token from T

  // Organization
  tags: string[],          // ["Study", "Deep-Work"]
  pinned: boolean,         // Always visible regardless of lens

  // Layout
  w: number,               // Column span (1-3)
  h: number,               // Row span (1-2)

  // Content
  widgets: Widget[],       // Array of widgets (see below)

  // Metadata (for future backend)
  createdAt?: ISO8601,
  updatedAt?: ISO8601,
}
```

### The Widget Object

A **Widget** is content inside a Tile. Multiple widgets can coexist in one tile:

```javascript
{
  // Identification
  id: string,              // Unique ID (e.g., "w1234567890")
  type: WidgetType,        // 'task', 'resource', 'note', 'calendar', 'mediagrid'

  // Display
  title: string,           // "Problem Sets"

  // Content (varies by type)
  data: {
    // For 'task' widget:
    tasks: [
      { id, text, done }
    ],

    // For 'resource' widget:
    items: [
      { id, title, subtitle, rating, tag }
    ],

    // For 'note' widget:
    content: string,

    // For 'calendar' widget:
    events: [
      { id, title, start, end }
    ],

    // For 'mediagrid' widget:
    items: [
      { id, text, source }
    ],
  },

  // Ghost suggestions (AI-generated recommendations)
  ghosts: [
    {
      id: string,
      text: string,
      rationale: string,
      status: 'proposed' | 'accepted' | 'rejected'
    }
  ],
}
```

### The Rect Object

The **Rect** object is computed by the layout engine. It determines where and how a tile renders:

```javascript
{
  left: number,            // Pixel position from left (includes padding)
  top: number,             // Pixel position from top (includes padding)
  width: number,           // Width in pixels
  height: number,          // Height in pixels
  collapsed: boolean,      // Whether tile is collapsed based on lens filter
}
```

### The Sandbox Item

**Sandbox** stores temporary items awaiting organization:

```javascript
{
  id: string,              // Unique ID
  text: string,            // The item content
  type: 'task' | 'link',   // Type determines target widget
  tags: string[],          // For filtering
  source?: string,         // Where it came from
}
```

---

## Core Components

### AppInner.jsx — The Root Container

**Purpose**: Main application container. Manages all global state and layout.

**Key Responsibilities**:

- Manage tiles and sandbox state
- Manage modal state (expanded, create, command palette, etc.)
- Calculate grid layout via `useGridLayout` hook
- Handle grid-level drop events
- Render all tiles + "+" button

**Key State Variables**:

```javascript
const [tiles, setTiles] = useState(SEED_TILES);
const [sandbox, setSandbox] = useState(SEED_SANDBOX);
const [activeLens, setLens] = useState([]); // Active tag filters
const [expandedId, setExpandedId] = useState(null); // Currently expanded tile
const [gapFillId, setGapFillId] = useState(null); // Tile with AI suggestions open
const [sandboxOpen, setSandboxOpen] = useState(false);
const [cmdOpen, setCmdOpen] = useState(false);
const [createOpen, setCreateOpen] = useState(false);
```

**Key Methods**:

- `updateTile(updated)` — Update any tile in state
- `createTile({title, baseWidget, tags})` — Add new tile
- `handleGridDrop(e)` — Drop widget/item on grid to create tile
- `handleGapFill(tileId)` — Add ghost suggestions to a tile

**Renders**:

- Header with logo, lens filters, sandbox button, command palette button
- Lens status bar (if any lens active)
- Main grid container with tiles
- "+" NewTile button
- Modal overlays (FABToolbox, SandboxDrawer, CommandPalette, CreateTileModal, TileExpandedOverlay)

### BentoTile.jsx — Individual Tile

**Purpose**: Renders a single tile with its content and interactions.

**Key Responsibilities**:

- Display tile header (emoji, title, tags, pin status)
- Render widgets in tile
- Handle drag-over for hot state
- Handle drop events (add widgets/sandbox items)
- Animate position/size changes
- Special rendering for collapsed tiles

**Key Props**:

```javascript
{
  tile: TileObject,
  rect: RectObject,                    // Position & size from layout
  onUpdateTile: (updated) => void,
  onGapFill: (tileId) => void,
  isGapFilling: boolean,               // Show loading state
  onExpand: (tileId) => void,
  onSandboxItemDropped: (itemId) => void,
}
```

**Key Features**:

- **Absolute positioning** using `left: rect.left`, `top: rect.top`, etc.
- **Spring animations** on position/size changes via Framer Motion
- **Ripple effect** on successful drop
- **Collapsed view** when tile filtered out by lens
- **Special "+" tile rendering** (centered, dashed border)
- **Hot state** (blue glow) when dragging over

**Widget Rendering**:
Iterates through `tile.widgets` array and renders each via `AnimatedWidgetEntry` wrapper.

### Widget Components

Each widget type lives in `src/components/widgets/`:

#### TaskWidget.jsx

- Displays tasks with checkboxes
- Edit/delete individual tasks
- Task counter badge
- Strikethrough completed tasks

#### ResourceWidget.jsx

- Displays items (links, books, etc.)
- Rating system (1-5 stars)
- Tagging system
- Quick action buttons

#### NoteWidget.jsx

- Rich text editing (or plain text)
- Edit mode on click
- Character count
- Markdown support (optional)

#### CalendarWidget.jsx

- Event list or mini calendar view
- Date-based filtering
- Event creation modal

#### MediaGridWidget.jsx

- Grid layout of items
- Image thumbnails
- Lightbox view (optional)

### Modal Components

Located in `src/components/modals/`:

| Component                 | Purpose                      |
| ------------------------- | ---------------------------- |
| `TileExpandedOverlay.jsx` | Full-screen tile detail view |
| `CreateTileModal.jsx`     | New tile creation wizard     |
| `CommandPalette.jsx`      | ⌘K command interface         |
| `SandboxDrawer.jsx`       | Sandbox items panel          |
| `FABToolbox.jsx`          | Floating action buttons      |
| `PlacementBanner.jsx`     | Drag-drop feedback banner    |
| `ConfirmModal.jsx`        | Generic confirmation dialog  |

_Note_: the `TileExpandedOverlay` isn’t just a read‑only view – it provides editable widget titles and on‑the‑fly reordering via arrow controls. This is where users can name each widget or shuffle their order within the tile.

---

## State Management

### Current Approach: Local State (AppInner)

Currently, all state is managed in `AppInner.jsx` via `useState`. This works well for single-user, in-browser scenarios.

```javascript
// All state flows down as props to BentoTile
<BentoTile
  tile={tile}
  rect={rect}
  onUpdateTile={updateTile}
  onGapFill={handleGapFill}
  ...
/>
```

### Future Approach: Zustand Store

A **Zustand store** is prepared in `src/store/index.js` for future backend integration:

```javascript
const useToutStore = create(
  persist(
    (set, get) => ({
      tiles: [],
      updateTile: (tileId, updates) => {
        /* ... */
      },
      deleteTile: (tileId) => {
        /* ... */
      },
      createTile: (tileData) => {
        /* ... */
      },
      // More actions...
    }),
    { name: "tout-store" } // Persists to localStorage
  )
);
```

**To switch to Zustand**:

1. Import `useToutStore` in AppInner
2. Replace `useState` with store selectors
3. Replace `setTiles` with `updateTile`, etc.

### Context: DragContext

The **DragContext** manages drag-and-drop state globally:

```javascript
const {
  isDragging, // Boolean - any drag in progress
  dragType, // 'widget' | 'sandbox-item' | null
  hotTileId, // ID of tile currently being hovered
  setHotTileId, // Set hot tile
  startDrag, // Call when drag starts
  endDrag, // Call when drag ends
  dragPayloadRef, // Ref to drag data
} = useDrag();
```

**Usage**:

- BentoTile uses it to apply hover effects
- PlacementBanner uses it to show drag feedback
- Modals use it for drag-aware rendering

---

## Layout Engine

The **layout engine** is the heart of TOUT. It implements a smart packing algorithm that places tiles intelligently.

### Algorithm Overview

**File**: `src/utils/layoutEngine.js`

**Function**: `computeLayout(tiles, activeLens, containerWidth) => Map<tileId, rect>`

**Steps**:

1. **Filter by lens**: Separate tiles into expanded (visible) and collapsed (filtered)
2. **Sort**: Pinned tiles first, then others
3. **Create grid**: 50-row × 4-column binary grid (marks occupied cells)
4. **Pack tiles**: For each tile, find first available slot
5. **Occupy cells**: Mark grid cells as occupied
6. **Calculate rects**: Convert grid position to pixel coordinates
7. **Handle collapsed**: Render filtered tiles in a secondary horizontal row
8. **Virtual "+" tile**: Calculate position as first available 1×1 slot
9. **Placeholder tile**: When a draggable widget is over the grid the engine can compute a temporary "placeholder" rect. If there are collapsed tiles the placeholder is positioned at the end of the collapsed section (wrapping to a new row if necessary); otherwise it behaves like a normal 1×1 slot. This flag is exposed via the `placeholderTile` argument and is used by `AppInner` to draw a dashed gold overlay while dragging.

10. **Permanent add tile placement**: The actual "+ NEW TILE" tile follows the same rule as the placeholder when collapsed tiles exist. Instead of floating with expanded content it will sit in the secondary collapsed area after the last collapsed slot. When in this shrunken state the tile text and icon are scaled down and simplified ("NEW" instead of "NEW TILE") so the label still fits neatly. When no tiles are collapsed it again uses the first available 1×1 slot in the main grid. This ensures the add button stays with the filtered set when a lens is active.

### Code Structure

```javascript
const grid = Array.from({ length: 50 }, () => new Array(COLS).fill(false));

const findSlot = (w, h) => {
  const clampedW = Math.min(w, COLS); // Prevent exceeding grid

  for (let r = 0; r < grid.length - h; r++) {
    for (let c = 0; c <= COLS - clampedW; c++) {
      // Check if rectangle fits
      let fits = true;
      for (let dr = 0; dr < h; dr++) {
        for (let dc = 0; dc < clampedW; dc++) {
          if (grid[r + dr][c + dc]) {
            fits = false;
            break;
          }
        }
      }
      if (fits) return { r, c };
    }
  }
};

const occupy = (r, c, w, h) => {
  for (let dr = 0; dr < h; dr++) {
    for (let dc = 0; dc < w; dc++) {
      grid[r + dr][c + dc] = true;
    }
  }
};
```

### Compute Rect from Grid Position

```javascript
const colW = (availableWidth - GAP * (COLS - 1)) / COLS;

rects.set(tile.id, {
  left: PADDING + col * (colW + COL_GAP),
  top: row * (EXPANDED_H + ROW_GAP),
  width: colSpan * colW + (colSpan - 1) * COL_GAP,
  height: rowSpan * EXPANDED_H + (rowSpan - 1) * ROW_GAP,
  collapsed: false,
});
```

### Complexity

- **Time**: O(n × 50 × 4 × w × h) ≈ O(n) for typical tile sizes
- **Space**: O(50 × 4) = O(1) grid + O(n) rects map
- Called on every render via `useMemo([tiles, activeLens, containerW])`

### When to Recalculate

Layout recalculates when:

- Tiles array changes (add/remove/order)
- Active lens changes (filter tiles)
- Container width changes (responsive resize)

---

## Hooks & Utilities

### useGridLayout.js

**Purpose**: Calculate layout for all tiles.

**Returns**:

```javascript
{
  gridRef: RefObject,     // Ref to grid container for ResizeObserver
  layout: Map<id, rect>,  // Computed positions for all tiles
}
```

**Implementation**:

- Uses `ResizeObserver` to track container width changes
- Memoizes `computeLayout` results
- Returns early if tiles array is empty

**Usage**:

```javascript
const { gridRef, layout } = useGridLayout(tiles, activeLens);
const rect = layout.get(tile.id); // Get position for this tile
const gridHeight = layout.get("__height__")?.height || 600;
```

### useKeyboardShortcuts.js

**Purpose**: Global keyboard event handling.

**Shortcuts**:

- `⌘K` → Open command palette
- `Esc` → Close modals
- `⌘/` → Toggle focus mode (optional)

**Implementation**:

```javascript
useKeyboardShortcuts({
  onCommandPalette: () => setCmdOpen(true),
  onEscape: () => {
    /* close all modals */
  },
  onSandbox: () => setSandboxOpen(true),
});
```

Uses `useEffect` with keyboard event listeners. Cleans up on unmount.

### Helper Utilities

**File**: `src/utils/helpers.js`

```javascript
// Focus props for styled elements
const focusProps = {
  onFocus: (e) => {
    /* highlight */
  },
  onBlur: (e) => {
    /* reset */
  },
};

// Maybe others...
```

---

## Design System

### Color Tokens (Design Language)

**File**: `src/constants/tokens.js`

```javascript
export const T = {
  // Structural colors
  void: "#060608", // Darkest background
  base: "#0C0C11", // Main background
  surface: "#101016", // Tile background

  // Interactive colors
  focus: "#4B8EF0", // Blue for focus states
  violet: "#7B68EE", // Widget color
  rose: "#D95B78", // Widget color
  teal: "#38B8B0", // Widget color
  lime: "#6DBB57", // Widget color
  sky: "#4E9FD8", // Widget color
  amber: "#D4824A", // Widget color
  gold: "#C9A227", // Accent/CTA color

  // Text colors
  primary: "#EEEAF8", // Main text
  secondary: "#8C88AA", // Secondary text
  muted: "#484660", // Tertiary text

  // Utilities
  gold10: "rgba(201,162,39,0.10)",
  gold20: "rgba(201,162,39,0.20)",
  focusRing: "0 0 0 1px rgba(75,142,240,0.40), ...",
};
```

### Using Colors

```javascript
// Define tile emoji background
style={{
  background: `${tile.color}14`,   // 20% opacity
  border: `1px solid ${tile.color}28`,
}}

// Widget accent lines
style={{
  borderBottom: `2px solid ${T.gold}`,
}}
```

### Spacing Scale

- **Gap values**: 8px, 13px, 16px, 24px
- **Padding**: 14px (inside tiles), 24px (container padding)
- **Border radius**: 14px (tiles), 7px (small elements), 999px (pills)

### Typography

- **Font** (Monospace): 'JetBrains Mono', fallback 'Courier New'
- **Font** (Display): 'Syne' for headers
- **Sizes**: 8.5px (tiny), 9px (small), 10.5px (body), 11px (labels), 13px (tile titles), 15px (nav)
- **Weights**: 400 (regular), 600 (medium), 700 (bold), 800-900 (extra bold)

---

## Key Algorithms

### Dense Packing Algorithm

TOUT uses a **first-fit decreasing (FFD)** variant:

1. Sort tiles by size (larger first) — not implemented, just uses insertion order
2. For each tile, find first available rectangular slot in the grid
3. Mark grid cells as occupied
4. Repeat until all tiles placed

**Advantages**:

- Deterministic (same input always produces same output)
- Efficient (O(n) with small constant)
- Fills holes naturally

**Limitations**:

- Doesn't guarantee minimum grid height
- Can leave gaps with small tiles
- Order matters (could sort by size for better packing)

### Lens Filtering

Separates tiles into two tiers:

1. **Expanded tier**: Visible tiles (match lens or pinned)
2. **Collapsed tier**: Filtered tiles (appear in secondary row)

When no lens active, all tiles are in expanded tier.

### Gap Filling

Shows AI-generated suggestions in empty space:

```javascript
// Suggestions are stored in widget.ghosts
widget.ghosts = [
  {
    id,
    text,
    rationale,
    status,
  },
];

// Click "✦ GAPS" to accept
// This triggers handleGapFill(tileId)
```

---

## Data Flow

### Creating a New Tile

```
User clicks "+" button
  ↓
CreateTileModal opens
  ↓
User fills form & submits
  ↓
createTile({title, baseWidget, tags})
  ↓
State updates: setTiles([...tiles, newTile])
  ↓
AppInner re-renders with new tile
  ↓
useGridLayout recalculates layout
  ↓
BentoTile animates into new position
```

### Adding a Widget to a Tile

```
User drags widget onto tile
  ↓
BentoTile.onDrop() fires
  ↓
Extract widget-type from event.dataTransfer
  ↓
Append widget to tile.widgets array
  ↓
updateTile(tileWithNewWidget)
  ↓
AnimatedWidgetEntry renders new widget with entrance animation
```

### Applying a Lens Filter

```
User clicks tag button
  ↓
setLens([...activeLens, tag])
  ↓
AppInner re-renders
  ↓
useGridLayout recalculates with filtered tiles
  ↓
BentoTile.animate() calls Framer Motion spring
  ↓
Tiles move to new positions
  ↓
Filtered tiles collapse into secondary row
```

---

## Common Tasks

### Adding a New Widget Type

1. **Create component** `src/components/widgets/NewWidget.jsx`

   ```javascript
   export function NewWidget({ widget, onUpdate, isNew }) {
     // Component code
   }
   ```

2. **Register in WIDGET_REGISTRY** `src/constants/widgets.js`

   ```javascript
   export const WIDGET_REGISTRY = {
     newwidget: {
       label: "New Widget",
       icon: "◎",
       color: T.sky,
       desc: "Short description",
     },
   };
   ```

3. **Handle in widget switch** `src/components/widgets/WidgetRenderer.jsx`

   ```javascript
   case 'newwidget':
     return <NewWidget {...props} />;
   ```

4. **Add default data** in `createTile()` default data object
   ```javascript
   const defData = {
     // ...
     newwidget: {
       /* initial state */
     },
   };
   ```

### Modifying the Layout Algorithm

**File**: `src/utils/layoutEngine.js`

The `computeLayout()` function is the key. Modify:

- `findSlot()` for different packing strategy
- Grid size for responsive breakpoints
- Gap logic for collapsed tiles

**Then test**:

- Various tile sizes
- Different container widths
- With/without lens filters
- Edge cases (1 tile, many small tiles, 1 large tile)

### Adding a New Keyboard Shortcut

**File**: `src/hooks/useKeyboardShortcuts.js`

```javascript
export function useKeyboardShortcuts({
  onCommandPalette,
  onYourNewAction, // Add here
  onEscape,
  onSandbox,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "n") {
        // Example: ⌘N
        onYourNewAction();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onYourNewAction]);
}
```

Then in AppInner:

```javascript
useKeyboardShortcuts({
  onYourNewAction: () => {
    /* your code */
  },
  // ...
});
```

### Changing Layout Dimensions

**File**: `src/constants/grid.js`

```javascript
export const COLS = 4; // Change column count here
export const EXPANDED_H = 180; // Change row height here
export const COL_GAP = 13; // Change horizontal gap
export const ROW_GAP = 13; // Change vertical gap
export const PADDING = 24; // Change container padding
```

All calculations reference these constants, so changes propagate automatically.

---

## Performance Considerations

### Layout Calculation Memoization

The layout recalculates only when dependencies change:

```javascript
const layout = useMemo(() => {
  return computeLayout(tiles, activeLens, containerW);
}, [tiles, activeLens, containerW]); // Dependencies
```

This prevents unnecessary recalculations on every render.

### Animations at 60fps

Framer Motion uses GPU-accelerated transforms:

```javascript
animate={{
  left: rect.left,      // GPU: transform: translateX()
  top: rect.top,        // GPU: transform: translateY()
  width: rect.width,    // CPU: expensive, but rarely changes
  height: rect.height,  // CPU: expensive, but rarely changes
}}
```

To optimize:

- Avoid animating layout properties (width, height)
- Use `transform` instead of `left/top` when possible
- Batch updates to minimize reflows

### Tile Rendering Optimization

Each BentoTile is an independent component. To memoize:

```javascript
export const BentoTile = memo(
  function BentoTile(props) {
    // Component code
  },
  (prevProps, nextProps) => {
    // Custom comparison for deep equality
    return deepEqual(prevProps.tile, nextProps.tile);
  }
);
```

Currently no memoization; can be added if performance issues arise.

### Sandbox & Modals

Modals use `AnimatePresence` for unmounting:

```javascript
<AnimatePresence>{isOpen && <Modal />}</AnimatePresence>
```

This prevents off-screen modals from consuming resources.

---

## Testing Strategy

### Unit Tests (Not Currently Implemented)

Suggested test structure:

```
__tests__/
├── utils/
│   ├── layoutEngine.test.js
│   └── helpers.test.js
├── hooks/
│   └── useGridLayout.test.js
├── contexts/
│   └── DragContext.test.js
└── components/
    ├── BentoTile.test.js
    └── widgets/
        └── TaskWidget.test.js
```

### Testing the Layout Engine

```javascript
describe("computeLayout", () => {
  it("should place 4 1x1 tiles in a 4-column grid", () => {
    const tiles = [
      { id: "1", w: 1, h: 1, tags: [] },
      { id: "2", w: 1, h: 1, tags: [] },
      { id: "3", w: 1, h: 1, tags: [] },
      { id: "4", w: 1, h: 1, tags: [] },
    ];

    const layout = computeLayout(tiles, [], 900);

    expect(layout.get("1").left).toBe(24); // PADDING
    expect(layout.get("4").top).toBeGreaterThan(0); // 2nd row
  });
});
```

### Integration Tests

Test complete user flows:

```javascript
describe("User creates and filters tiles", () => {
  it("should show only tiles matching active lens", () => {
    // 1. Create 3 tiles: one "Study", one "Work", one "Personal"
    // 2. Activate "Study" lens
    // 3. Assert only "Study" and pinned tiles visible
    // 4. Assert others collapsed
  });
});
```

### Manual Testing Checklist

- [ ] Create tile
- [ ] Delete tile
- [ ] Resize tile (change w, h)
- [ ] Add widget to tile
- [ ] Remove widget
- [ ] Drag item to sandbox
- [ ] Drag item from sandbox to tile
- [ ] Apply lens filter
- [ ] Switch between lenses
- [ ] Pin/unpin tile
- [ ] Expand tile to detail view
- [ ] Edit tile title/emoji
- [ ] Click gap fill
- [ ] Drag to reorder (tiles shouldn't actually reorder, just animate)

---

## Dependencies

### Core Framework

| Package       | Version | Purpose                 |
| ------------- | ------- | ----------------------- |
| React         | 18+     | UI framework            |
| Vite          | 4+      | Build tool & dev server |
| Framer Motion | 10+     | Animation library       |

### State & Context

| Package        | Version | Purpose                     |
| -------------- | ------- | --------------------------- |
| Zustand        | 4+      | State management (prepared) |
| (localStorage) | -       | Persistence (browser API)   |

### Utilities

| Package    | Version | Purpose                                    |
| ---------- | ------- | ------------------------------------------ |
| (none yet) | -       | Consider adding lodash, date-fns as needed |

### Development

| Package  | Version | Purpose         |
| -------- | ------- | --------------- |
| ESLint   | -       | Code quality    |
| Prettier | -       | Code formatting |

---

## Recent Changes & Updates

### Navbar UI Improvements

- **Logo**: 30px → 38px, border-radius 9px → 10px
- **Header padding**: "10px 24px" → "16px 32px"
- **Title font size**: 13px → 15px
- **Tag chips**: Now set `xs={false}` for consistent larger display

### Core Features Implemented

- **AI-Powered Suggestions**: Ghost items in Task, Note, and Resource widgets with accept/reject workflow
- **Tag-Based Filtering**: Lens system filters tiles by tags; pinned tiles always visible
- **Six Widget Types**: Task, Resource, Note, Calendar, MediaGrid (all fully functional)
- **Professional Modals**: Command Palette (⌘K), FAB Toolbox, Sandbox Drawer (⌘Shift+S), Expanded Overlay, Placement Banner
- **Drag-and-Drop System**: Context-based dragging for widgets and sandbox items with hot tile feedback
- **Responsive Masonry Layout**: Auto-packing algorithm with collapsed sidebar for filtered tiles
- **Keyboard Navigation**: Global shortcuts (⌘K, ⌘Shift+S, Escape) for quick access
- **Persistent State**: Zustand store with localStorage ready for backend integration
- **Animations**: Framer Motion throughout (tiles, modals, widget entry, drag feedback)

---

## Future Enhancements

### Backend Integration

1. Replace local state with Zustand store
2. Add API client for CRUD operations
3. Implement real-time sync (WebSockets)
4. Add authentication

### Features

- **Richer widgets**: Feature enhancement on widgets
- **Rich text editor**: Markdown support in notes
- **Image upload**: Media grid enhancements
- **Dark/light mode toggle**: Theme system
- **Export/import**: Save dashboard as JSON/PDF
- **Templates**: Pre-built tile layouts for common use cases
- **Collaborative editing**: Multiple users on same dashboard

### Performance

1. Virtual scrolling for large tile counts
2. Web Workers for layout calculation
3. IndexedDB for offline support
4. Service Worker for PWA

### UX

1. Tile reordering (drag to specific position)
2. Undo/redo stack
3. Search across all tiles
4. Advanced filtering (by date, tag combinations, etc.)
5. Tile templates (quick duplicate)

---

## Debugging Tips

### React DevTools

- Inspect component tree
- Check props and state
- Profile render performance
- Check hook dependencies

### Framer Motion

- Inspect animation values: visualize spring physics
- Check `animate` vs `initial` mismatch
- Verify `layoutId` consistency for layout animations

### Layout Issues

1. Check `containerW` in `useGridLayout` (ResizeObserver)
2. Log `grid` state in `computeLayout` to see occupied cells
3. Console.log `rects` Map to verify positions
4. Use browser DevTools to measure elements

---

## Code Organization

### Import Aliases

THOU uses path aliases defined in `vite.config.js`:

```javascript
'@': /src/,
'@components': /src/components/,
'@constants': /src/constants/,
'@hooks': /src/hooks/,
'@utils': /src/utils/,
// etc.
```

Use these for cleaner imports:

```javascript
// ✅ Good
import { BentoTile } from "@components/tiles/BentoTile";
import { useGridLayout } from "@hooks/useGridLayout";

// ❌ Avoid
import { BentoTile } from "../../../components/tiles/BentoTile";
```

Happy coding! 🎉
