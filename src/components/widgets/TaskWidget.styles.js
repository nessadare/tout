// src/components/widgets/TaskWidget.styles.js
import { T, FONTS } from "@constants";

export const taskStyles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
  },
  progressSection: {
    marginBottom: 4,
  },
  progressHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 9,
    color: T.muted,
    fontFamily: FONTS.sans, // was monospace
    letterSpacing: "normal", // removed tracking
  },
  progressCount: {
    fontSize: 9,
    color: T.muted,
    fontFamily: FONTS.sans, // was monospace
  },
  taskItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: 8,
    padding: "4px 0",
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
  checkbox: (done) => ({
    width: 13,
    height: 13,
    borderRadius: 3,
    flexShrink: 0,
    marginTop: 2,
    border: `1.5px solid ${done ? T.violet : T.active}`, // changed violet → gold
    background: done ? T.violet : "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.15s",
  }),
  checkmark: {
    color: "#fff",
    fontSize: 8,
  },
  taskText: (done) => ({
    fontSize: 12,
    color: T.primary,
    lineHeight: 1.45,
    textDecoration: done ? "line-through" : "none",
  }),
  ghostsSection: {
    marginTop: 4,
    display: "flex",
    flexDirection: "column",
    gap: 3,
  },
  ghostsLabel: {
    fontSize: 9,
    color: T.gold,
    fontFamily: FONTS.sans, // was monospace
    letterSpacing: "normal", // removed tracking
    opacity: 0.8,
  },
  inputWrapper: {
    display: "flex",
    gap: 6,
    marginTop: 4,
  },
  input: {
    flex: 1,
    background: T.raised,
    border: `1px solid ${T.subtle}`,
    borderRadius: 7,
    padding: "5px 9px",
    fontSize: 11.5,
    color: T.primary,
    outline: "none",
    fontFamily: "inherit",
    transition: "border-color 0.15s, box-shadow 0.15s",
  },
};
