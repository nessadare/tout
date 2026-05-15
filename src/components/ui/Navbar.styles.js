// src/components/ui/Navbar.styles.js
import { T, FONTS } from "@constants";

export const navbarStyles = {
  header: {
    position: "sticky",
    top: 0,
    zIndex: 30,
    background: `${T.base}EC`,
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    borderBottom: `1px solid ${T.hairline}`,
    padding: "12px 32px", // slightly reduced vertical padding
    display: "flex",
    alignItems: "center",
    gap: 24,
  },
  logoContainer: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    flexShrink: 0,
  },
  logoBox: {
    width: 38,
    height: 38,
    borderRadius: 12, // more rounded
    background: `linear-gradient(135deg,${T.gold},${T.violet})`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 20, // slightly larger
    fontWeight: 700,
    color: T.void,
    fontFamily: FONTS.serif, // Playfair for logo letter
  },
  toutTitle: {
    fontSize: 16,
    fontWeight: 700,
    letterSpacing: "-0.01em", // removed wide tracking
    color: T.primary,
    fontFamily: FONTS.serif, // Playfair for "TOUT"
  },
  toutSub: {
    fontSize: 9,
    color: T.muted,
    letterSpacing: "normal", // removed wide tracking
    marginTop: -2,
    fontFamily: FONTS.sans, // DM Sans, not monospace
  },
  lensesArea: {
    display: "flex",
    gap: 8,
    flex: 1,
    flexWrap: "wrap",
    padding: "0 8px",
    alignItems: "center",
  },
  lensWrapper: (marginLeft) => ({
    position: "relative",
    marginLeft: marginLeft || 0,
  }),
  dropMarker: {
    position: "absolute",
    left: -6,
    top: "50%",
    transform: "translateY(-50%)",
    width: 3,
    height: 20,
    background: T.gold,
    borderRadius: 2,
    boxShadow: `0 0 6px ${T.gold}`,
    pointerEvents: "none",
  },
  editButton: (isEditing) => ({
    fontSize: 11,
    color: isEditing ? T.gold : T.muted,
    opacity: isEditing ? 1 : 0.7,
    background: "none",
    border: "none",
    cursor: "pointer",
    fontFamily: FONTS.sans, // was monospace
    padding: "4px 8px",
    borderRadius: 40, // pill shape
    transition: "all 0.15s",
  }),
  cmdButton: {
    background: T.raised,
    border: `1px solid ${T.hairline}`,
    borderRadius: 40, // pill shape
    padding: "6px 14px",
    color: T.secondary,
    cursor: "pointer",
    fontSize: 11,
    fontFamily: FONTS.sans, // was monospace
    fontWeight: 500,
    outline: "none",
    transition: "all 0.15s",
  },
  sandboxButton: {
    background: T.raised, // was gold10
    border: `1px solid ${T.hairline}`,
    borderRadius: 40, // pill shape
    padding: "6px 16px",
    color: T.gold,
    cursor: "pointer",
    fontSize: 11,
    fontFamily: FONTS.sans, // was monospace
    fontWeight: 600,
    letterSpacing: "normal", // removed tracking
    display: "flex",
    alignItems: "center",
    gap: 8,
    outline: "none",
    transition: "all 0.15s",
  },
  sandboxBadge: {
    background: T.gold,
    color: T.void,
    borderRadius: 40,
    padding: "2px 8px",
    fontSize: 10,
    fontWeight: 700,
    fontFamily: FONTS.sans,
  },
  addLensButton: {
    background: `${T.overlay}`,
    border: `1px solid ${T.hairline}`,
    borderRadius: 40,
    padding: "2px 4px",
    fontSize: 11,
    fontFamily: FONTS.sans,
    fontWeight: 500,
    color: T.secondary,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    transition: "all 0.15s",
    lineHeight: 1,
    whiteSpace: "nowrap",
  },
};
