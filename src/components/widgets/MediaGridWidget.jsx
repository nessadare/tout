import { T } from "@constants";

export function MediaGridWidget({ widget }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
      {(widget.data.items || []).map((item) => (
        <div
          key={item.id}
          style={{
            background: T.raised,
            border: `1px solid ${T.subtle}`,
            borderRadius: 8,
            padding: "9px",
            transition: "border-color 0.15s, background 0.15s",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = `${T.lime}50`;
            e.currentTarget.style.background = T.overlay;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = T.subtle;
            e.currentTarget.style.background = T.raised;
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 11,
              color: T.primary,
              lineHeight: 1.5,
              fontStyle: "italic",
            }}
          >
            "{item.text}"
          </p>
          <p
            style={{
              margin: "4px 0 0",
              fontSize: 9,
              color: T.muted,
              fontFamily: "monospace",
            }}
          >
            — {item.source}
          </p>
        </div>
      ))}
    </div>
  );
}
