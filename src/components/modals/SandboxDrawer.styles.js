// src/components/modals/SandboxDrawer.styles.js
import { T } from "@constants";

export const drawerStyles = {
  container: {
    position: "fixed",
    top: 0,
    right: 0,
    bottom: 0,
    width: 340,
    background: T.surface,
    borderLeft: `1px solid ${T.hairline}`, // changed: T.subtle → T.hairline
    zIndex: 50,
    display: "flex",
    flexDirection: "column",
    transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
    boxShadow: "-24px 0 10px rgba(0,0,0,0.2)",
  },
  header: {
    padding: "18px 18px 14px",
    borderBottom: `1px solid ${T.hairline}`,
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  title: {
    margin: 0,
    fontSize: 11,
    fontWeight: 900,
    fontFamily: "'JetBrains Mono', monospace", // changed: "monospace" → specific font
    color: T.primary,
    letterSpacing: "0.12em",
  },
  subtitle: {
    margin: "2px 0 0",
    fontSize: 10.5,
    color: T.secondary,
    fontFamily: "'Inter', sans-serif", // added for clarity
  },
  closeButton: {
    background: "none",
    border: "none",
    color: T.muted,
    cursor: "pointer",
    fontSize: 16,
  },
  modeToggle: {
    display: "flex",
    gap: 6,
    marginBottom: 12,
  },
  modeButton: (isActive) => ({
    flex: 1,
    background: isActive ? T.gold20 : "transparent",
    border: `1px solid ${isActive ? T.gold : T.hairline}`, // changed: T.subtle → T.hairline
    borderRadius: 40, // changed: 8 → 40 (pill shape)
    padding: "5px 0",
    fontSize: 10,
    fontFamily: "'JetBrains Mono', monospace",
    cursor: "pointer",
    color: isActive ? T.gold : T.muted,
  }),
  inputStyle: {
    width: "100%",
    background: T.raised,
    border: `1px solid ${T.hairline}`, // changed: T.subtle → T.hairline
    borderRadius: 8,
    padding: "8px 10px",
    fontSize: 12,
    color: T.primary,
    outline: "none",
    fontFamily: "'Inter', sans-serif", // changed: "inherit" → Inter
    marginBottom: 8,
  },
  quickRow: {
    display: "flex",
    gap: 8,
  },
  addButton: {
    background: T.gold20,
    border: `1px solid ${T.gold}50`,
    borderRadius: 40, // changed: 8 → 40 (pill shape)
    padding: "0 16px", // adjusted for pill shape
    color: T.gold,
    fontSize: 18,
    cursor: "pointer",
  },
  detailedSubmit: (disabled) => ({
    width: "100%",
    background: T.gold20,
    border: `1px solid ${T.gold}50`,
    borderRadius: 40, // changed: 8 → 40
    padding: "7px 0",
    color: T.gold,
    fontSize: 12,
    fontFamily: "'JetBrains Mono', monospace",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
  }),
  itemList: {
    flex: 1,
    overflowY: "auto",
    padding: "11px 14px",
    display: "flex",
    flexDirection: "column",
    gap: 8, // increased: 6 → 8
  },
  emptyState: {
    textAlign: "center",
    marginTop: 48,
    opacity: 0.4,
  },
  emptyIcon: { fontSize: 30 },
  emptyText: {
    color: T.muted,
    fontSize: 11,
    margin: 0,
    fontFamily: "'Inter', sans-serif",
  },
  item: {
    background: T.raised,
    borderRadius: 12, // changed: 9 → 12
    border: `1px solid ${T.hairline}`, // changed: T.subtle → T.hairline
    padding: "12px 14px", // increased padding
    cursor: "grab",
    transition: "all 0.15s",
  },
  itemRow: { display: "flex", alignItems: "flex-start", gap: 8 },
  itemIcon: { fontSize: 12, marginTop: 2 }, // increased size
  itemText: {
    margin: 0,
    fontSize: 12, // increased: 11.5 → 12
    color: T.primary,
    wordBreak: "break-all",
    flex: 1,
    fontFamily: "'Inter', sans-serif",
  },
  itemFooter: {
    fontSize: 9, // increased: 8.5 → 9
    color: T.muted,
    marginTop: 6,
    fontFamily: "'JetBrains Mono', monospace",
    display: "flex",
    justifyContent: "space-between",
  },
  deleteButton: {
    background: "none",
    border: "none",
    color: T.muted,
    cursor: "pointer",
    fontSize: 10,
  },
  footer: {
    padding: "9px 14px",
    borderTop: `1px solid ${T.hairline}`,
    fontSize: 9.5,
    color: T.muted,
    textAlign: "center",
    fontFamily: "'JetBrains Mono', monospace",
  },
};
