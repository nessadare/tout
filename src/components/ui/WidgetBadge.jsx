// src/components/ui/WidgetBadge.jsx
import { WIDGET_REGISTRY } from "@constants";
import { T } from "@constants";

export function WidgetBadge({ type, title, onClick, widgetId }) {
  const w = WIDGET_REGISTRY[type];
  if (!w) return null;

    const handleClick = (e) => {
      e.stopPropagation(); // Prevents tile expansion when clicking badge
      e.preventDefault();
      if (onClick) {
        onClick(widgetId || type);
      }
    };

  return (
    <span
      onClick={handleClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "2px 7px",
        borderRadius: 5,
        fontSize: 9,
        fontFamily: "'JetBrains Mono', monospace",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        background: `${w.color}12`,
        color: w.color,
        border: `1px solid ${w.color}28`,
        cursor: "pointer",
        transition: "background 0.12s, opacity 0.12s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = `${w.color}24`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = `${w.color}12`;
      }}
    >
      <span style={{ fontSize: 10 }}>{w.icon}</span>
      <span>{title || w.label}</span>
    </span>
  );
}
