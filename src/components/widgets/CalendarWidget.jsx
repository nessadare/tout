import { T } from "@constants";

export function CalendarWidget() {
  const today = new Date().getDate();
  const days = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7,1fr)",
          gap: 2,
          marginBottom: 1,
        }}
      >
        {days.map((d, i) => (
          <div
            key={i}
            style={{
              textAlign: "center",
              fontSize: 8,
              color: T.muted,
              fontFamily: "monospace",
            }}
          >
            {d}
          </div>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7,1fr)",
          gap: 2,
        }}
      >
        {Array.from({ length: 28 }, (_, i) => {
          const d = i + 1;
          const isT = d === today;
          return (
            <div
              key={i}
              style={{
                height: 22,
                borderRadius: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 9.5,
                fontFamily: "monospace",
                color: isT ? T.void : T.secondary,
                background: isT ? T.rose : "transparent",
                border: `1px solid ${isT ? T.rose : T.subtle}`,
                fontWeight: isT ? 800 : 400,
                cursor: "pointer",
                transition: "border-color 0.12s",
              }}
              onMouseEnter={(e) => {
                if (!isT) e.currentTarget.style.borderColor = T.active;
              }}
              onMouseLeave={(e) => {
                if (!isT) e.currentTarget.style.borderColor = T.subtle;
              }}
            >
              {d}
            </div>
          );
        })}
      </div>
    </div>
  );
}
