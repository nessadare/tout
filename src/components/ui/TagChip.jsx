import { T } from "@constants";
import { focusProps } from "@utils/helpers";


export function TagChip({ tag, active, onClick, xs = false, onMouseEnter, onMouseLeave, collapsed }) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      {...focusProps}
      style={{
        padding: xs ? "2px 7px" : "3px 9px",
        borderRadius: 999,
        fontSize: xs ? 9 : 10,
        fontFamily: "'JetBrains Mono', monospace",
        fontWeight: 700,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        background: active ? T.gold : T.subtle,
        color: active ? T.void : T.secondary,
        border: active
          ? `1px solid rgba(228,184,74,0.45)`
          : "1px solid transparent",
        cursor: onClick || collapsed ? "pointer" : "default",
        transition: "background 0.15s, color 0.15s",
        outline: "none",
        flexShrink: 0,
      }}
    >
      {tag}
    </button>
  );
}
