import { T } from "@constants";

export const resourceStyles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  itemCard: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "9px 11px",
    borderRadius: 8,
    background: T.raised,
    border: `1px solid ${T.subtle}`,
    cursor: "pointer",
    transition: "border-color 0.15s, background 0.15s",
  },
  itemContent: { flex: 1 },
  itemTitle: { fontSize: 12.5, fontWeight: 700, color: T.primary },
  itemSubtitle: { fontSize: 10, color: T.secondary, marginTop: 1 },
  itemMeta: { display: "flex", alignItems: "center", gap: 6 },
  tag: {
    fontSize: 9,
    padding: "2px 6px",
    borderRadius: 4,
    background: `${T.teal}14`,
    color: T.teal,
    fontFamily: "monospace",
  },
  stars: (rating) => ({
    fontSize: 10,
    color: T.gold,
    letterSpacing: "-1px",
  }),
  linkIcon: { fontSize: 12, color: T.muted },
  ghostsSection: {
    marginTop: 2,
    display: "flex",
    flexDirection: "column",
    gap: 3,
  },
  ghostsLabel: {
    fontSize: 9,
    color: T.gold,
    fontFamily: "monospace",
    letterSpacing: "0.08em",
    opacity: 0.8,
  },
};
