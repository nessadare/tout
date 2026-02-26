# TOUT — Life OS

A modern, interactive dashboard for organizing your life. TOUT is a bento-grid-based life management system that helps you visualize, prioritize, and manage all aspects of your life in one beautiful interface.

## Features

### 📦 Bento Grid Layout

- **Smart packing algorithm** that automatically arranges tiles of various sizes
- **4-column responsive grid** that adapts to your screen size
- **Smooth animations** when tiles reflow and reorganize
- **Flexible tile sizes**: 1×1 (small), 2×1 (medium), 2×2 (large), 3×1 (wide)

### 🏷️ Lens Filtering

- **Tag-based filtering** to focus on specific life areas
- **Quick lens switching** between Study, Work, Creative, Personal, Health, and more
- **Pinned tiles** that always stay visible regardless of active lens
- **Real-time filtering** without page reloads

### 🔧 Rich Widget System

Tiles can contain multiple widgets:

- **Tasks** — Track todos and check them off
- **Resources** — Save links and references with ratings
- **Notes** — Write and edit plans and ideas
- **Calendar** — View and manage events
- **Media Grid** — Visual collections of images or media

### 🎯 Smart Gap Filling

- **Ghost suggestions** appear in empty spaces
- **One-click gap filling** to populate suggestions across your dashboard
- Intelligent recommendations based on your tile content

### 📥 Sandbox System

- **Drag-and-drop capture zone** for new items
- **Quick item collection** before organizing into tiles
- **Smart routing** that adds items to existing widgets or creates new ones

### ⌘ Keyboard Shortcuts

- **⌘K** — Command Palette for quick actions
- **Esc** — Close modals and overlays
- **Drag to organize** — Reposition tiles naturally

### 🌈 Beautiful Design

- **Dark-themed interface** optimized for focus
- **Color-coded tiles** for quick visual scanning
- **Smooth animations** and transitions throughout
- **Responsive typography** and spacing

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd tout

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

## Usage

### Creating a Tile

1. Click the **"+ NEW TILE"** button at the end of your grid
2. Enter a title and select a base widget type
3. Add tags to organize it with your lens system
4. Start building!

### Using Lenses

1. Click on any tag in the top navigation bar to activate it
2. Tiles with that tag become visible; others collapse
3. Pinned tiles always remain visible
4. Click **"Everything"** to see all tiles again

### Adding Widgets

Drag widget types from the left panel into any tile, or use the Command Palette (⌘K).

Once a widget is inside a tile you can open the tile (click it) to give the widget a custom name and use the up/down arrows to reorder widgets within that tile.

### Using the Sandbox

1. Click **"◈ SANDBOX"** in the top right
2. Drop items there for later organization
3. Drag them into tiles to add them as content

### Gap Filling

When a tile has suggestions:

1. Click **"✦ GAPS"** to see AI-powered recommendations
2. Review the suggestions
3. Click to accept them into your widget

## Keyboard Shortcuts

| Shortcut     | Action                |
| ------------ | --------------------- |
| `⌘K`         | Open Command Palette  |
| `Esc`        | Close modals          |
| `Click tile` | Expand to detail view |
| `Drag tile`  | Reorder in grid       |

## Project Structure

```
src/
├── components/
│   ├── AppInner.jsx          # Main grid container
│   ├── tiles/                # Tile component & variants
│   ├── widgets/              # Widget types
│   ├── ui/                   # Reusable UI components
│   └── modals/               # Dialog & overlay modals
├── hooks/                    # Custom React hooks
├── contexts/                 # Global state (drag context)
├── utils/                    # Helpers & algorithms
├── data/                     # Seed data
├── constants/                # Design tokens & config
└── App.jsx                   # Root component
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Performance

TOUT is optimized for performance:

- Memoized layout calculations
- Efficient grid packing algorithm (O(n²) worst case)
- Spring animations at 60fps
- Virtual scrolling for large tile counts (future)

## Contributing

We welcome contributions! Please see [SWE.md](SWE.md) for detailed development guidelines and architecture documentation.

## License

MIT

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

---

**Made with ❤️ for life organization**
