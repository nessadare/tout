// src/components/modals/FABToolbox.jsx
import { useState } from "react";
import { useDrag } from "@contexts/DragContext";
import { T, WIDGET_REGISTRY } from "@constants";
import { focusProps } from "@utils/helpers";
import { fabStyles as styles } from "./FABToolbox.styles";

// ----- Subcomponents -----
const MenuItem = ({ type, wt, onDragStart, onDragEnd }) => (
  <div
    draggable="true"
    onDragStart={(e) => onDragStart(e, type)}
    onDragEnd={onDragEnd}
    style={styles.menuItem}
    onMouseEnter={(e) => (e.currentTarget.style.background = T.overlay)} // was T.raised, use overlay for consistency
    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
  >
    <span style={styles.menuItemIcon(wt.color)}>{wt.icon}</span>
    <div style={{ pointerEvents: "none" }}>
      <div style={styles.menuItemLabel}>{wt.label}</div>
      <div style={styles.menuItemDesc}>{wt.desc}</div>
    </div>
  </div>
);

const BlankTileItem = ({ onCreateBlankTile, onClose }) => (
  <div
    onClick={() => {
      onCreateBlankTile();
      onClose();
    }}
    style={styles.blankTileItem}
    onMouseEnter={(e) => (e.currentTarget.style.background = T.overlay)}
    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
  >
    <span style={styles.blankTileIcon}>⊕</span>
    <div>
      <div style={styles.blankTileLabel}>Blank tile</div>{" "}
      {/* changed from "New Empty Frame" */}
      <div style={styles.blankTileDesc}>Start with no widgets</div>{" "}
      {/* changed for clarity */}
    </div>
  </div>
);

const FABButton = ({ open, toggleOpen }) => (
  <button
    onClick={toggleOpen}
    {...focusProps}
    style={styles.fabButton(open)}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = "scale(1.08)";
      e.currentTarget.style.transition =
        "transform 0.2s cubic-bezier(0.4,0,0.2,1)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = "scale(1)";
    }}
  >
    <span style={styles.fabIcon(open)}>
      {open ? "×" : "+"} {/* changed: ⊞ → + / × */}
    </span>
  </button>
);

// ----- Main Component -----
export function FABToolbox({ onCreateBlankTile }) {
  const [open, setOpen] = useState(false);
  const { startDrag, endDrag } = useDrag();
  const [dragging, setDragging] = useState(false);

  const handleDragStart = (e, type) => {
    console.log("🎯 FAB drag start:", type);
    setDragging(true);
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData("widget-type", type);
    e.dataTransfer.setData("text/plain", type);

    const dragImg = e.target.cloneNode(true);
    dragImg.style.position = "absolute";
    dragImg.style.top = "-1000px";
    document.body.appendChild(dragImg);
    e.dataTransfer.setDragImage(dragImg, 0, 0);
    setTimeout(() => document.body.removeChild(dragImg), 0);

    startDrag("widget", type);
    setTimeout(() => setOpen(false), 50);
  };

  const handleDragEnd = () => {
    console.log("🎯 FAB drag end");
    setDragging(false);
    endDrag();
  };

  const toggleOpen = () => setOpen((prev) => !prev);

  return (
    <div style={styles.container}>
      <div style={styles.menu(open)}>
        <div style={styles.menuHeader}>
          <span style={styles.menuHeaderText}>Add a widget</span>{" "}
          {/* changed */}
        </div>
        {Object.entries(WIDGET_REGISTRY).map(([type, wt]) => (
          <MenuItem
            key={type}
            type={type}
            wt={wt}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          />
        ))}
        <div style={styles.divider} />
        <BlankTileItem
          onCreateBlankTile={onCreateBlankTile}
          onClose={() => setOpen(false)}
        />
      </div>
      <FABButton open={open} toggleOpen={toggleOpen} />
    </div>
  );
}
