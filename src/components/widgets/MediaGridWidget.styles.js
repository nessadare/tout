// src/components/widgets/MediaGridWidget.styles.js
import { T, FONTS } from "@constants";

export const mediaStyles = {
  container: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 6,
  },
  card: {
    background: T.raised,
    border: `1px solid ${T.subtle}`,
    borderRadius: 8,
    padding: "9px",
    transition: "border-color 0.15s, background 0.15s",
    cursor: "pointer",
  },
  quote: {
    margin: 0,
    fontSize: 11,
    color: T.primary,
    lineHeight: 1.5,
    fontStyle: "italic",
  },
  source: {
    margin: "4px 0 0",
    fontSize: 9,
    color: T.muted,
    fontFamily: FONTS.sans, // was monospace
  },
};
