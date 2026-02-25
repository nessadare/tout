import { T } from "@constants";
import { GhostItem } from "@components/ui/GhostItem";

export function ResourceWidget({ widget, onUpdate }) {
  const items = widget.data.items || [];
  const ghosts = (widget.ghosts || []).filter((g) => g.status === "proposed");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {items.map((item) => (
        <div
          key={item.id}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 11px",
            borderRadius: 8,
            background: T.raised,
            border: `1px solid ${T.subtle}`,
            cursor: "pointer",
            transition: "border-color 0.15s, background 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = `${T.teal}50`;
            e.currentTarget.style.background = T.overlay;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = T.subtle;
            e.currentTarget.style.background = T.raised;
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: T.primary }}>
              {item.title}
            </div>
            <div style={{ fontSize: 10, color: T.secondary, marginTop: 1 }}>
              {item.subtitle}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {item.tag && (
              <span
                style={{
                  fontSize: 9,
                  padding: "2px 6px",
                  borderRadius: 4,
                  background: `${T.teal}14`,
                  color: T.teal,
                  fontFamily: "monospace",
                }}
              >
                {item.tag}
              </span>
            )}
            {item.rating > 0 && (
              <span
                style={{ fontSize: 10, color: T.gold, letterSpacing: "-1px" }}
              >
                {"★".repeat(item.rating)}
                {"☆".repeat(5 - item.rating)}
              </span>
            )}
            <span style={{ fontSize: 12, color: T.muted }}>↗</span>
          </div>
        </div>
      ))}

      {ghosts.length > 0 && (
        <div
          style={{
            marginTop: 2,
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          <div
            style={{
              fontSize: 9,
              color: T.gold,
              fontFamily: "monospace",
              letterSpacing: "0.08em",
              opacity: 0.8,
            }}
          >
            ✦ AI FOUND
          </div>
          {ghosts.map((g) => (
            <GhostItem
              key={g.id}
              ghost={g}
              onAccept={() =>
                onUpdate({
                  ...widget,
                  ghosts: (widget.ghosts || []).filter((x) => x.id !== g.id),
                })
              }
              onDismiss={() =>
                onUpdate({
                  ...widget,
                  ghosts: (widget.ghosts || []).filter((x) => x.id !== g.id),
                })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
