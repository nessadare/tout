// src/components/AppInner.styles.js
import { T, PADDING } from "@constants";

export const appStyles = {
  container: {
    minHeight: "100vh",
    background: T.base,
    color: T.primary,
    fontFamily: "'JetBrains Mono','Courier New',monospace",
  },
  lensBar: {
    margin: "14px 24px",
    padding: "6px 13px",
    background: T.gold10,
    border: `1px solid ${T.gold}18`,
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    gap: 7,
  },
  lensIndicator: {
    fontSize: 9,
    color: T.gold,
    fontFamily: "monospace",
    letterSpacing: "0.06em",
    flexShrink: 0,
  },
  lensStats: {
    fontSize: 9,
    color: T.muted,
    marginLeft: 4,
  },
  clearButton: {
    marginLeft: "auto",
    background: "none",
    border: "none",
    color: T.muted,
    cursor: "pointer",
    fontSize: 10,
    outline: "none",
    flexShrink: 0,
    fontFamily: "monospace",
  },
  gridMain: {
    position: "relative",
    padding: `18px ${PADDING}px 120px`,
    maxWidth: 1400,
    margin: "0 auto",
    transition: "height 0.4s cubic-bezier(0.34,1.56,0.64,1)",
  },
};
