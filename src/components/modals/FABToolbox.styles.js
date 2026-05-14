// src/components/modals/FABToolbox.styles.js
import { T, FONTS } from "@constants";

export const fabStyles = {
  container: {
    position: "fixed",
    bottom: 24, // changed: 26 → 24 (consistent spacing)
    left: 24, // changed: 26 → 24
    zIndex: 60,
  },
  menu: (open) => ({
    position: "absolute",
    bottom: 66, // adjusted for larger button (was 58)
    left: 0,
    background: T.raised, // changed: T.surface → T.raised
    border: `1px solid ${T.hairline}`, // changed: T.mid → T.hairline
    borderRadius: 16, // increased: 14 → 16
    padding: "9px 0",
    boxShadow: "0 24px 64px rgba(0,0,0,0.60)",
    minWidth: 220, // slightly wider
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
    fontSize: 11,
    fontWeight: 500,
    color: T.muted,
    fontFamily: FONTS.sans,
    letterSpacing: "0.1em",
  },
  menuItem: {
    display: "flex",
    alignItems: "center",
    gap: 12, // increased: 11 → 12
    padding: "8px 14px", // increased padding
    cursor: "grab",
    transition: "background 0.12s",
    userSelect: "none",
  },
  menuItemIcon: (color) => ({
    fontSize: 14, // increased: 13 → 14
    color: color,
    flexShrink: 0,
    pointerEvents: "none",
  }),
  menuItemLabel: {
    fontSize: 12, // increased: 11.5 → 12
    color: T.primary,
    fontWeight: 600,
    fontFamily: FONTS.sans,
  },
  menuItemDesc: {
    fontSize: 9,
    color: T.muted,
    fontFamily: FONTS.sans,
  },
  divider: {
    height: 1,
    background: T.hairline,
    margin: "5px 0",
  },
  blankTileItem: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "8px 14px",
    cursor: "pointer",
    transition: "background 0.12s",
  },
  blankTileIcon: {
    fontSize: 14,
    color: T.secondary,
  },
  blankTileLabel: {
    fontSize: 12,
    color: T.primary,
    fontWeight: 600,
    fontFamily: FONTS.sans,
  },
  blankTileDesc: {
    fontSize: 9,
    color: T.muted,
    fontFamily: FONTS.sans,
  },
  fabButton: (open) => ({
    width: 52, // changed: 48 → 52
    height: 52, // changed: 48 → 52
    borderRadius: 16, // changed: 13 → 16
    background: open ? T.gold : T.raised,
    border: `1px solid ${open ? T.gold : T.hairline}`, // changed: T.mid → T.hairline
    cursor: "pointer",
    color: open ? T.void : T.primary,
    fontSize: 22, // increased: 19 → 22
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
