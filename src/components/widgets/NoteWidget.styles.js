// src/components/widgets/NoteWidget.styles.js
import { T, FONTS } from "@constants";

export const noteStyles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  editorWrapper: (editing) => ({
    background: T.raised,
    borderRadius: 8,
    border: `1px solid ${editing ? T.gold : T.subtle}`,
    boxShadow: editing ? T.goldFocusRing : "none",
    transition: "border-color 0.15s, box-shadow 0.15s",
    overflow: "hidden",
  }),
  textarea: {
    width: "100%",
    minHeight: 90,
    background: "transparent",
    border: "none",
    outline: "none",
    resize: "vertical",
    padding: "9px 11px",
    fontSize: 12,
    color: T.primary,
    lineHeight: 1.65,
    fontFamily: "inherit",
  },
  preview: {
    padding: "9px 11px",
    fontSize: 12,
    color: T.secondary,
    lineHeight: 1.65,
    cursor: "text",
    minHeight: 65,
    whiteSpace: "pre-wrap",
  },
  placeholder: {
    color: T.muted,
    fontStyle: "italic",
  },
  ghostsSection: {
    display: "flex",
    flexDirection: "column",
    gap: 3,
  },
  ghostsLabel: {
    fontSize: 9,
    color: T.gold,
    fontFamily: FONTS.sans, // was monospace
    letterSpacing: "normal", // removed wide tracking
    opacity: 0.8,
  },
};
