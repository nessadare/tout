// src/components/widgets/NoteWidget.styles.js
import { T, FONTS } from "@constants";

export const noteStyles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },

  editorWrapper: (editing) => ({
    background: T.raised,
    borderRadius: 10,
    border: `1px solid ${editing ? T.gold : T.hairline}`,
    boxShadow: editing ? `0 0 0 2px ${T.gold}20` : "none",
    transition: "border-color 0.15s, box-shadow 0.15s",
    overflow: "hidden",
  }),

  toolbar: {
    display: "flex",
    gap: 2,
    padding: "5px 8px",
    borderBottom: `1px solid ${T.hairline}`,
    background: T.surface,
  },
  toolbarBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: T.secondary,
    fontSize: 12,
    padding: "3px 7px",
    borderRadius: 5,
    outline: "none",
    transition: "background 0.12s, color 0.12s",
    fontFamily: FONTS.sans,
  },

  textarea: {
    width: "100%",
    minHeight: 100,
    background: "transparent",
    border: "none",
    outline: "none",
    resize: "vertical",
    padding: "11px 13px",
    fontSize: 13.5,
    color: T.primary,
    lineHeight: 1.65,
    fontFamily: FONTS.sans,
  },

  preview: {
    padding: "11px 13px",
    fontSize: 13.5,
    color: T.secondary,
    lineHeight: 1.65,
    cursor: "text",
    minHeight: 72,
    fontFamily: FONTS.sans,
  },
  placeholder: {
    color: T.muted,
    fontStyle: "italic",
  },

  mdLine: { margin: "2px 0" },
  mdH1: {
    fontSize: 16,
    fontWeight: 700,
    color: T.primary,
    fontFamily: FONTS.serif,
    margin: "4px 0 2px",
    letterSpacing: "-0.01em",
  },
  mdH2: {
    fontSize: 14,
    fontWeight: 700,
    color: T.primary,
    fontFamily: FONTS.serif,
    margin: "3px 0 1px",
  },
  mdBold: {
    fontWeight: 700,
    color: T.primary,
  },
  mdItalic: {
    fontStyle: "italic",
    color: T.secondary,
  },
  mdCode: {
    background: T.overlay,
    color: T.teal,
    borderRadius: 4,
    padding: "1px 5px",
    fontSize: "0.9em",
    fontFamily: "monospace",
  },

  statsBar: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "5px 13px",
    borderTop: `1px solid ${T.hairline}`,
    background: T.surface,
  },
  statText: {
    fontSize: 10.5,
    color: T.muted,
    fontFamily: FONTS.sans,
  },
  statDot: {
    fontSize: 10,
    color: T.muted,
  },

  ghostsSection: {
    paddingTop: 8,
    borderTop: `1px solid ${T.hairline}`,
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  ghostsLabel: {
    fontSize: 11,
    color: T.gold,
    fontFamily: FONTS.sans,
    fontWeight: 600,
    marginBottom: 2,
  },
};
