import { T } from "@constants";

export function BlankShell({ isHot }) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        border: `1.5px dashed ${isHot ? T.focus : T.ghost}`,
        borderRadius: 10,
        padding: 16,
        position: "relative",
        background: isHot ? "rgba(75,142,240,0.06)" : "transparent",
        transition: "border-color 0.2s, background 0.2s",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 10,
          opacity: 0.03,
          backgroundImage: `radial-gradient(circle, ${T.primary} 1px, transparent 1px)`,
          backgroundSize: "16px 16px",
          pointerEvents: "none",
        }}
      />
      <span
        style={{
          fontSize: 20,
          color: isHot ? T.focus : T.ghost,
          transition: "color 0.2s",
          position: "relative",
        }}
      >
        ⊕
      </span>
      <p
        style={{
          margin: 0,
          fontSize: 11,
          color: isHot ? T.focus : T.muted,
          textAlign: "center",
          lineHeight: 1.5,
          fontFamily: "monospace",
          position: "relative",
          transition: "color 0.2s",
        }}
      >
        {isHot ? "Drop here to begin" : "Drag a widget or note here"}
      </p>
    </div>
  );
}
