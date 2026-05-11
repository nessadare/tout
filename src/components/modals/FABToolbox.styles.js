// src/components/modals/FABToolbox.styles.js
import { T } from "@constants";

export const fabStyles = {
  container: {
    position: "fixed",
    bottom: 26,
    left: 26,
    zIndex: 60,
  },
  menu: (open) => ({
    position: "absolute",
    bottom: 58,
    left: 0,
    background: T.surface,
    border: `1px solid ${T.mid}`,
    borderRadius: 14,
    padding: "9px 0",
    boxShadow: "0 24px 64px rgba(0,0,0,0.80)",
    minWidth: 208,
    opacity: open ? 1 : 0,
    transform: open ? "translateY(0) scale(1)" : "translateY(10px) scale(0.97)",
    pointerEvents: open ? "all" : "none",
    transition:
      "opacity 0.2s cubic-bezier(0.4,0,0.2,1), transform 0.2s cubic-bezier(0.4,0,0.2,1)",
    willChange: "opacity, transform",
    zIndex: 61,
  }),
  menuHeader: {
    padding: "2px 14px 9px",
    borderBottom: `1px solid ${T.hairline}`,
    marginBottom: 5,
  },
  menuHeaderText: {
    fontSize: 8.5,
    color: T.muted,
    fontFamily: "monospace",
    letterSpacing: "0.1em",
  },
  menuItem: {
    display: "flex",
    alignItems: "center",
    gap: 11,
    padding: "7px 14px",
    cursor: "grab",
    transition: "background 0.12s",
    userSelect: "none",
    WebkitUserSelect: "none",
    MozUserSelect: "none",
  },
  menuItemIcon: (color) => ({
    fontSize: 13,
    color: color,
    flexShrink: 0,
    pointerEvents: "none",
  }),
  menuItemLabel: {
    fontSize: 11.5,
    color: T.primary,
    fontWeight: 600,
  },
  menuItemDesc: {
    fontSize: 9,
    color: T.muted,
  },
  divider: {
    height: 1,
    background: T.hairline,
    margin: "5px 0",
  },
  blankTileItem: {
    display: "flex",
    alignItems: "center",
    gap: 11,
    padding: "7px 14px",
    cursor: "pointer",
    transition: "background 0.12s",
  },
  blankTileIcon: {
    fontSize: 13,
    color: T.secondary,
  },
  blankTileLabel: {
    fontSize: 11.5,
    color: T.primary,
    fontWeight: 600,
  },
  blankTileDesc: {
    fontSize: 9,
    color: T.muted,
  },
  fabButton: (open) => ({
    width: 48,
    height: 48,
    borderRadius: 13,
    background: open ? T.gold : T.surface,
    border: `1px solid ${open ? T.gold : T.mid}`,
    cursor: "pointer",
    color: open ? T.void : T.primary,
    fontSize: 19,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: open
      ? `0 0 0 1px ${T.gold}50, 0 8px 32px ${T.gold40}`
      : "0 6px 24px rgba(0,0,0,0.55)",
    transition:
      "background 0.2s cubic-bezier(0.4,0,0.2,1), box-shadow 0.2s cubic-bezier(0.4,0,0.2,1), color 0.2s, border-color 0.2s",
    willChange: "transform",
    outline: "none",
    zIndex: 62,
  }),
  fabIcon: (open) => ({
    display: "inline-block",
    transform: open ? "rotate(45deg)" : "rotate(0deg)",
    transition: "transform 0.2s cubic-bezier(0.4,0,0.2,1)",
    willChange: "transform",
    lineHeight: 1,
  }),
};
