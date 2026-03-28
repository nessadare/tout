import { WIDGET_REGISTRY } from "@constants";

export function WidgetBadge({ type, title }) {
  const w = WIDGET_REGISTRY[type];
  if (!w) return null;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "2px 7px",
        borderRadius: 5,
        fontSize: 9,
        fontFamily: "'JetBrains Mono',monospace",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        background: `${w.color}14`,
        color: w.color,
        border: `1px solid ${w.color}28`,
        cursor: "default",
      }}
    >
      {title ? `${w.icon} ${title}` : `${w.icon} ${w.label}`}
    </span>
  );
}
