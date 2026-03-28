
import { T } from "@constants";
import { ALL_TAGS } from "@constants";
import { focusProps } from "@utils/helpers";
import { TagChip } from "./TagChip";

export function Navbar({ activeLens, setLens, setCmdOpen, setSandboxOpen, sandbox }) {

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 30,
        background: `${T.base}EC`,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: `1px solid ${T.hairline}`,
        padding: "16px 32px", // CHANGED from "10px 24px"
        display: "flex",
        alignItems: "center",
        gap: 20, // CHANGED from 16
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexShrink: 0,
        }}
      >
        {" "}
        <div
          style={{
            width: 38, // CHANGED from 30
            height: 38, // CHANGED from 30
            borderRadius: 10, // CHANGED from 9
            background: `linear-gradient(135deg,${T.gold},${T.violet})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18, // CHANGED from 15
            fontWeight: 900,
            color: T.void,
            fontFamily: "'Syne',sans-serif",
          }}
        >
          T
        </div>
        <div>
          <div
            style={{
              fontSize: 15, // CHANGED from 13
              fontWeight: 900,
              letterSpacing: "0.15em",
              color: T.primary,
              fontFamily: "'Syne',sans-serif",
            }}
          >
            TOUT
          </div>
          <div
            style={{
              fontSize: 8.5, // CHANGED from 7.5
              color: T.muted,
              letterSpacing: "0.08em",
              marginTop: -1,
              fontFamily: "monospace",
            }}
          >
            LIFE OS
          </div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          gap: 6, // CHANGED from 5
          flex: 1,
          flexWrap: "wrap",
          padding: "0 16px", // CHANGED from "0 12px"
          alignItems: "center",
        }}
      >
        <button
          onClick={() => setLens([])}
          {...focusProps}
          style={{
            padding: "4px 13px",
            borderRadius: 999,
            fontSize: 10.5,
            fontFamily: "monospace",
            fontWeight: 800,
            letterSpacing: "0.05em",
            background: activeLens.length === 0 ? T.gold : T.subtle,
            color: activeLens.length === 0 ? T.void : T.secondary,
            border: "none",
            cursor: "pointer",
            outline: "none",
            transition: "background 0.15s, color 0.15s",
          }}
        >
          Everything
        </button>
        {ALL_TAGS.map((tag) => (
          <TagChip
            key={tag}
            tag={tag}
            xs={false} // CHANGED from xs (default was undefined, now explicitly false for larger size)
            active={activeLens.includes(tag)}
            onClick={() =>
              setLens((p) =>
                p.includes(tag) ? p.filter((t) => t !== tag) : [...p, tag]
              )
            }
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            collapsed={null}
          />
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
        {" "}
        <button
          onClick={() => setCmdOpen(true)}
          {...focusProps}
          style={{
            background: T.surface,
            border: `1px solid ${T.subtle}`,
            borderRadius: 9,
            padding: "8px 14px",
            color: T.secondary,
            cursor: "pointer",
            fontSize: 11,
            fontFamily: "monospace",
            outline: "none",
            transition: "border-color 0.15s",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = T.focus;
            e.currentTarget.style.boxShadow = T.focusRing;
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = T.subtle;
            e.currentTarget.style.boxShadow = "none";
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
        >
          ⌘K
        </button>
        <button
          onClick={() => setSandboxOpen(true)}
          {...focusProps}
          style={{
            background: T.gold10,
            border: `1px solid ${T.gold}35`,
            borderRadius: 9,
            padding: "8px 16px",
            color: T.gold,
            cursor: "pointer",
            fontSize: 10.5,
            fontFamily: "monospace",
            fontWeight: 800,
            letterSpacing: "0.06em",
            display: "flex",
            alignItems: "center",
            gap: 7,
            outline: "none",
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = T.gold20)}
          onMouseLeave={(e) => (e.currentTarget.style.background = T.gold10)}
        >
          ◈ SANDBOX
          {sandbox.length > 0 && (
            <span
              style={{
                background: T.gold,
                color: T.void,
                borderRadius: 999,
                padding: "2px 7px", // CHANGED from "1px 6px"
                fontSize: 9.5, // CHANGED from 8.5
                fontWeight: 900,
              }}
            >
              {sandbox.length}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
