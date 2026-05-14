// src/components/AppInner.styles.js
import { T, PADDING, FONTS } from "@constants";

export const appStyles = {
  container: {
    minHeight: "100vh",
    background: T.base,
    color: T.primary,
    fontFamily: FONTS.sans, // changed
  },
  lensBar: {
    margin: "0 32px 20px 32px",
    padding: "8px 16px",
    background: T.raised,
    border: `1px solid ${T.hairline}`,
    borderLeft: `3px solid ${T.gold}`,
    borderRadius: 12,
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    fontFamily: FONTS.sans, // added so children inherit
  },
  lensIndicator: {
    fontSize: 9,
    color: T.gold,
    fontFamily: FONTS.sans, // was monospace
    letterSpacing: "0.06em", // keep? optional – can remove later
    flexShrink: 0,
  },
  lensStats: {
    fontSize: 9,
    color: T.muted,
    marginLeft: 4,
    fontFamily: FONTS.sans, // was monospace
  },
  clearButton: {
    marginLeft: "auto",
    background: "none",
    border: "none",
    color: T.muted,
    cursor: "pointer",
    fontSize: 10,
    outline: "none",
    fontFamily: FONTS.sans, // was monospace
    padding: "2px 8px",
    borderRadius: 40,
    transition: "all 0.15s",
  },
  gridMain: {
    position: "relative",
    padding: `24px ${PADDING}px 100px`,
    maxWidth: 1400,
    margin: "0 auto",
    transition: "height 0.4s cubic-bezier(0.34,1.56,0.64,1)",
  },
};
