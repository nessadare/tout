import { T } from "@constants";

export function ProgressBar({ value, max, color }) {
  const pct = max > 0 ? (value / max) * 100 : 0;

  return (
    <div
      style={{
        height: 2,
        background: T.hairline,
        borderRadius: 1,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${pct}%`,
          background: color,
          borderRadius: 1,
          transition: "width 0.4s ease",
          willChange: "width",
        }}
      />
    </div>
  );
}
