import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { T, WIDGET_REGISTRY, ALL_TAGS } from "@constants";
import { TagChip } from "@components/ui/TagChip";

export function CreateTileModal({ open, onClose, onCreate }) {
  const [title, setTitle] = useState("");
  const [baseWidget, setBase] = useState("task");
  const [selTags, setSel] = useState([]);

  const submit = () => {
    if (!title.trim()) return;
    onCreate({ title: title.trim(), baseWidget, tags: selTags });
    setTitle("");
    setBase("task");
    setSel([]);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(6,6,8,0.82)",
              zIndex: 300,
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
            }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: "-50%", x: "-50%" }}
            animate={{ opacity: 1, scale: 1, y: "-50%", x: "-50%" }}
            exit={{ opacity: 0, scale: 0.95, y: "-50%", x: "-50%" }}
            transition={{
              duration: 0.18,
              ease: [0.4, 0, 0.2, 1],
            }}
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              width: 460,
              background: T.surface,
              border: `1px solid ${T.active}`,
              borderRadius: 16,
              zIndex: 301,
              padding: "24px",
              boxShadow: "0 40px 100px rgba(0,0,0,0.95)",
              maxHeight: "88vh",
              overflowY: "auto",
            }}
          >
            <h2
              style={{
                margin: "0 0 18px",
                fontSize: 16,
                fontWeight: 900,
                fontFamily: "'Syne',sans-serif",
                color: T.primary,
              }}
            >
              New Tile
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="Tile title"
                style={{
                  background: T.raised,
                  border: `1px solid ${T.subtle}`,
                  borderRadius: 9,
                  padding: "10px 13px",
                  fontSize: 14,
                  color: T.primary,
                  outline: "none",
                  fontFamily: "inherit",
                  transition: "border-color 0.15s, box-shadow 0.15s",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = T.focus;
                  e.currentTarget.style.boxShadow = T.focusRing;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = T.subtle;
                  e.currentTarget.style.boxShadow = "none";
                }}
              />

              <div>
                <p
                  style={{
                    margin: "0 0 7px",
                    fontSize: 9.5,
                    color: T.muted,
                    fontFamily: "monospace",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}
                >
                  Base Layer
                </p>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 4 }}
                >
                  {Object.entries(WIDGET_REGISTRY).map(([type, wt]) => (
                    <div
                      key={type}
                      onClick={() => setBase(type)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 11,
                        padding: "9px 11px",
                        borderRadius: 9,
                        cursor: "pointer",
                        border: `1px solid ${baseWidget === type ? `${wt.color}50` : T.subtle}`,
                        background:
                          baseWidget === type ? `${wt.color}0C` : "transparent",
                        transition: "all 0.15s",
                      }}
                    >
                      <span style={{ fontSize: 13, color: wt.color }}>
                        {wt.icon}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: T.primary,
                          }}
                        >
                          {wt.label}
                        </div>
                        <div style={{ fontSize: 9.5, color: T.muted }}>
                          {wt.desc}
                        </div>
                      </div>
                      {baseWidget === type && (
                        <span style={{ color: wt.color, fontSize: 11 }}>✓</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p
                  style={{
                    margin: "0 0 7px",
                    fontSize: 9.5,
                    color: T.muted,
                    fontFamily: "monospace",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}
                >
                  Tags
                </p>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {ALL_TAGS.map((tag) => (
                    <TagChip
                      key={tag}
                      tag={tag}
                      xs
                      active={selTags.includes(tag)}
                      onClick={() =>
                        // if tag is already selected, remove it. Otherwise, add it to the selection.
                        setSel((p) =>
                          p.includes(tag) ? p.filter((x) => x !== tag) : [...p, tag],
                        )
                      }
                      onMouseEnter={null}
                      onMouseLeave={null}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 7, marginTop: 4 }}>
                <button
                  onClick={onClose}
                  style={{
                    flex: 1,
                    padding: "10px",
                    background: "none",
                    border: `1px solid ${T.subtle}`,
                    borderRadius: 9,
                    color: T.secondary,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: 13,
                    outline: "none",
                    transition: "border-color 0.15s",
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = T.focus)}
                  onBlur={(e) => (e.currentTarget.style.borderColor = T.subtle)}
                >
                  Cancel
                </button>
                <button
                  onClick={submit}
                  style={{
                    flex: 2,
                    padding: "10px",
                    background: T.gold,
                    border: "none",
                    borderRadius: 9,
                    color: T.void,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: 13,
                    fontWeight: 900,
                    outline: "none",
                    transition: "opacity 0.15s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.88")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                >
                  Create Tile →
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
