import {
  COLS,
  COL_GAP,
  ROW_GAP,
  EXPANDED_H,
  COLLAPSED_H,
  PADDING,
  MIN_COL_WIDTH,
} from "@constants";

export function computeLayout(
  tiles,
  activeLens,
  containerWidth,
  placeholderTile = false,
) {
  // Ensure we have a valid container width
  if (!containerWidth || containerWidth < 300) {
    containerWidth = 900; // fallback
  }

  const availW = containerWidth - PADDING * 2;
  const colW = (availW - COL_GAP * (COLS - 1)) / COLS;
  const rects = new Map();

  const isCollapsed = (tile) => {
    if (!activeLens || activeLens.length === 0) return false;
    if (tile.pinned) return false;
    return !tile.tags.some((t) => activeLens.includes(t));
  };

  // Separate tiles (excluding the virtual "+" tile)
  const expandedTiles = [];
  const collapsedTiles = [];

  tiles.forEach((tile) => {
    if (tile.id === "__add_tile__") return; // Skip the virtual "+" tile

    if (isCollapsed(tile)) {
      collapsedTiles.push(tile);
    } else {
      expandedTiles.push(tile);
    }
  });

  // Sort expanded: pinned first
  expandedTiles.sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return 0;
  });

  // === LAYOUT EXPANDED TILES ===
  // Create a 50-row grid to place tiles
  const grid = Array.from({ length: 50 }, () => new Array(COLS).fill(false));

  const findSlot = (w, h) => {
    // Clamp width to COLS to prevent tiles from exceeding grid
    const clampedW = Math.min(w, COLS);

    for (let r = 0; r < grid.length - h; r++) {
      for (let c = 0; c <= COLS - clampedW; c++) {
        let fits = true;
        outer: for (let dr = 0; dr < h; dr++) {
          for (let dc = 0; dc < clampedW; dc++) {
            if (grid[r + dr][c + dc]) {
              fits = false;
              break outer;
            }
          }
        }
        if (fits) return { r, c };
      }
    }
    return { r: 0, c: 0 };
  };

  const occupy = (r, c, w, h) => {
    const clampedW = Math.min(w, COLS);
    for (let dr = 0; dr < h; dr++)
      for (let dc = 0; dc < clampedW; dc++)
        if (grid[r + dr] && grid[r + dr][c + dc] !== undefined)
          grid[r + dr][c + dc] = true;
  };

  for (const tile of expandedTiles) {
    const colSpan = Math.min(tile.w || 1, COLS);
    const rowSpan = tile.h || 1;

    const { r, c } = findSlot(colSpan, rowSpan);
    occupy(r, c, colSpan, rowSpan);

    const tileH = EXPANDED_H * rowSpan + ROW_GAP * (rowSpan - 1);

    rects.set(tile.id, {
      left: PADDING + c * (colW + COL_GAP),
      top: r * (EXPANDED_H + ROW_GAP),
      width: colSpan * colW + (colSpan - 1) * COL_GAP,
      height: tileH,
      collapsed: false,
    });
  }

  // Find where expanded tiles end
  let maxExpandedBottom = 0;
  expandedTiles.forEach((tile) => {
    const rect = rects.get(tile.id);
    if (rect) {
      maxExpandedBottom = Math.max(maxExpandedBottom, rect.top + rect.height);
    }
  });

  // === LAYOUT COLLAPSED TILES ===
  if (collapsedTiles.length > 0) {
    const collapsedRowStart = Math.ceil(
      maxExpandedBottom / (EXPANDED_H + ROW_GAP),
    );
    const collapsedGap = 8;
    const collapsedColWidth = Math.min(280, colW);

    let collapsedX = PADDING;
    let collapsedY = collapsedRowStart * (EXPANDED_H + ROW_GAP) + ROW_GAP * 2;
    let currentRowMaxHeight = COLLAPSED_H;

    collapsedTiles.forEach((tile, index) => {
      // Check if tile would overflow
      if (
        collapsedX + collapsedColWidth > containerWidth - PADDING &&
        index > 0
      ) {
        collapsedX = PADDING;
        collapsedY += currentRowMaxHeight + collapsedGap;
        currentRowMaxHeight = COLLAPSED_H;
      }

      rects.set(tile.id, {
        left: collapsedX,
        top: collapsedY,
        width: collapsedColWidth,
        height: COLLAPSED_H,
        collapsed: true,
      });

      collapsedX += collapsedColWidth + collapsedGap;
    });
  }

  // === PLACEHOLDER TILE ===
  if (placeholderTile) {
    // only show when user is dragging a new item (caller decides)
    if (collapsedTiles.length > 0) {
      // place placeholder in collapsed region after the last collapsed tile
      const lastCollapsed = collapsedTiles[collapsedTiles.length - 1];
      const lastCollapsedRect = rects.get(lastCollapsed.id);

      if (lastCollapsedRect) {
        const collapsedGap = 8;
        const collapsedColWidth = Math.min(280, colW);
        const nextLeft =
          lastCollapsedRect.left + lastCollapsedRect.width + collapsedGap;

        // fits on same row?
        if (nextLeft + collapsedColWidth <= containerWidth - PADDING) {
          rects.set("__add_tile_placeholder__", {
            left: nextLeft,
            top: lastCollapsedRect.top,
            width: collapsedColWidth,
            height: COLLAPSED_H,
            collapsed: true,
          });
        } else {
          // wrap to new row in collapsed section
          rects.set("__add_tile_placeholder__", {
            left: PADDING,
            top:
              lastCollapsedRect.top + lastCollapsedRect.height + collapsedGap,
            width: collapsedColWidth,
            height: COLLAPSED_H,
            collapsed: true,
          });
        }
      }
    } else {
      // no collapsed tiles – behave like a normal 1×1 slot
      const { r: pr, c: pc } = findSlot(1, 1);
      rects.set("__add_tile_placeholder__", {
        left: PADDING + pc * (colW + COL_GAP),
        top: pr * (EXPANDED_H + ROW_GAP),
        width: colW,
        height: EXPANDED_H,
        collapsed: false,
      });
    }
  }

  // === HANDLE VIRTUAL "+" TILE ===
  // Place the permanent "add" tile; if there are collapsed tiles it
  // should live in the collapsed region after the last collapsed slot.
  if (collapsedTiles.length > 0) {
    // reuse the same logic as placeholder but for the real tile
    const lastCollapsed = collapsedTiles[collapsedTiles.length - 1];
    const lastCollapsedRect = rects.get(lastCollapsed.id);
    if (lastCollapsedRect) {
      const collapsedGap = 8;
      const collapsedColWidth = Math.min(280, colW);
      const nextLeft =
        lastCollapsedRect.left + lastCollapsedRect.width + collapsedGap;

      if (nextLeft + collapsedColWidth <= containerWidth - PADDING) {
        rects.set("__add_tile__", {
          left: nextLeft,
          top: lastCollapsedRect.top,
          width: collapsedColWidth,
          height: COLLAPSED_H,
          collapsed: true,
        });
      } else {
        rects.set("__add_tile__", {
          left: PADDING,
          top: lastCollapsedRect.top + lastCollapsedRect.height + collapsedGap,
          width: collapsedColWidth,
          height: COLLAPSED_H,
          collapsed: true,
        });
      }
    } else {
      // fallback to normal slot if something went wrong
      const { r: addTileRow, c: addTileCol } = findSlot(1, 1);
      rects.set("__add_tile__", {
        left: PADDING + addTileCol * (colW + COL_GAP),
        top: addTileRow * (EXPANDED_H + ROW_GAP),
        width: colW,
        height: EXPANDED_H,
        collapsed: false,
      });
    }
  } else {
    // no collapsed tiles – behave like a normal 1×1 slot
    const { r: addTileRow, c: addTileCol } = findSlot(1, 1);
    rects.set("__add_tile__", {
      left: PADDING + addTileCol * (colW + COL_GAP),
      top: addTileRow * (EXPANDED_H + ROW_GAP),
      width: colW,
      height: EXPANDED_H,
      collapsed: false,
    });
  }

  // Calculate total grid height
  let maxBottom = 0;
  rects.forEach((rect, id) => {
    if (id !== "__height__") {
      maxBottom = Math.max(maxBottom, rect.top + rect.height);
    }
  });

  rects.set("__height__", { height: maxBottom + ROW_GAP * 2 });

  return rects;
}
