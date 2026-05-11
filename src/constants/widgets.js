import { T } from "./tokens";

export const WIDGET_REGISTRY = {
  task: {
    label: "Task List",
    icon: "⊡",
    color: T.violet,
    desc: "Actionable checklist",
  },
  resource: {
    label: "Resource List",
    icon: "⊞",
    color: T.teal,
    desc: "Links, cards, refs",
  },
  note: { label: "Document", icon: "≡", color: T.gold, desc: "Rich text note" },
  calendar: {
    label: "Calendar",
    icon: "◫",
    color: T.rose,
    desc: "Events & scheduling",
  },
  mediagrid: {
    label: "Media Grid",
    icon: "▦",
    color: T.lime,
    desc: "Images, quotes, mood",
  },
  // map: { label: "Map", icon: "⬡", color: T.sky, desc: "Locations" },
};
