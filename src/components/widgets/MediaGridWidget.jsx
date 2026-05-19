// src/components/widgets/MediaGridWidget.jsx
import { useState } from "react";
import { T } from "@constants";
import { mediaStyles as ms } from "./MediaGridWidget.styles";

const MediaCard = ({
  item,
  onDelete,
  onFavorite,
  layout,
  onClick,
  readOnly,
}) => {
  const [hov, setHov] = useState(false);
  const isList = layout === "list";

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
      style={{
        ...ms.card(hov),
        borderLeft: item.favorite
          ? `3px solid ${T.gold}`
          : ms.card(hov).borderLeft,
        display: "flex",
        flexDirection: isList ? "row" : "column",
        gap: isList ? 12 : 5,
        alignItems: isList ? "flex-start" : undefined,
      }}
    >
      <p style={ms.quote}>"{item.text}"</p>
      <div style={ms.cardFooter}>
        <p style={ms.source}>— {item.source}</p>
        {!readOnly && hov && (
          <div style={{ display: "flex", gap: 5 }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFavorite(item.id);
              }}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 13,
                color: item.favorite ? T.gold : T.muted,
                padding: 0,
              }}
            >
              ★
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.id);
              }}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: T.muted,
                fontSize: 15,
                padding: 0,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = T.danger)}
              onMouseLeave={(e) => (e.currentTarget.style.color = T.muted)}
            >
              ×
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const MediaExpand = ({ item, onClose }) => (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.4)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 999,
    }}
    onClick={onClose}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        background: T.surface,
        border: `1px solid ${T.hairline}`,
        borderRadius: 14,
        padding: "24px",
        maxWidth: 400,
      }}
    >
      <p
        style={{
          margin: "0 0 12px",
          fontSize: 15,
          lineHeight: 1.65,
          fontStyle: "italic",
          color: T.primary,
        }}
      >
        "{item.text}"
      </p>
      <p style={{ margin: "0 0 16px", fontSize: 12, color: T.muted }}>
        — {item.source}
      </p>
      <button
        onClick={() => navigator.clipboard?.writeText(item.text)}
        style={{
          padding: "4px 12px",
          border: `1px solid ${T.hairline}`,
          borderRadius: 40,
          background: "none",
          fontSize: 12,
          cursor: "pointer",
        }}
      >
        Copy
      </button>
    </div>
  </div>
);

export function MediaGridWidget({ widget, onUpdate, readOnly = false }) {
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const [source, setSource] = useState("");
  const [layout, setLayout] = useState("grid");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [shuffleHighlight, setShuffleHighlight] = useState(null);

  const items = widget.data?.items || [];
  const patch = (newItems) =>
    onUpdate?.({ ...widget, data: { ...widget.data, items: newItems } });

  const filtered = items
    .filter(
      (i) =>
        !search ||
        i.text.toLowerCase().includes(search.toLowerCase()) ||
        i.source.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0));

  const gridStyle =
    layout === "grid"
      ? { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }
      : layout === "masonry"
        ? { columns: 2, gap: 7 }
        : { display: "flex", flexDirection: "column", gap: 7 };

  return (
    <div style={ms.container}>
      {expanded && (
        <MediaExpand item={expanded} onClose={() => setExpanded(null)} />
      )}

      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search…"
          style={{ ...ms.addInput, flex: 1, padding: "5px 9px", fontSize: 12 }}
        />
        {["grid", "list", "masonry"].map((l) => (
          <button
            key={l}
            onClick={() => setLayout(l)}
            style={{
              padding: "4px 10px",
              borderRadius: 6,
              fontSize: 11.5,
              background: layout === l ? `${T.gold}18` : "none",
              color: layout === l ? T.gold : T.muted,
              border: `1px solid ${layout === l ? T.gold : T.hairline}`,
              cursor: "pointer",
            }}
          >
            {l[0].toUpperCase()}
          </button>
        ))}
        {!readOnly && items.length > 1 && (
          <button
            onClick={() => {
              const r = Math.floor(Math.random() * items.length);
              setShuffleHighlight(items[r].id);
              setTimeout(() => setShuffleHighlight(null), 2000);
            }}
            style={{
              padding: "4px 10px",
              borderRadius: 6,
              fontSize: 11.5,
              background: "none",
              border: `1px solid ${T.hairline}`,
              color: T.muted,
              cursor: "pointer",
            }}
          >
            ⇄
          </button>
        )}
      </div>

      <div style={gridStyle}>
        {filtered.map((item) => (
          <div
            key={item.id}
            style={{
              breakInside: "avoid",
              marginBottom: layout === "masonry" ? 7 : 0,
            }}
          >
            <MediaCard
              item={{
                ...item,
                favorite: item.favorite || shuffleHighlight === item.id,
              }}
              layout={layout}
              onDelete={(id) => patch(items.filter((i) => i.id !== id))}
              onFavorite={(id) =>
                patch(
                  items.map((i) =>
                    i.id === id ? { ...i, favorite: !i.favorite } : i
                  )
                )
              }
              onClick={() => setExpanded(item)}
              readOnly={readOnly}
            />
          </div>
        ))}
      </div>

      {filtered.length === 0 && !readOnly && (
        <div
          style={{
            border: `1px dashed ${T.hairline}`,
            borderRadius: 10,
            padding: "20px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 12.5,
              color: T.muted,
              fontStyle: "italic",
            }}
          >
            Add your first quote or verse.
          </p>
        </div>
      )}
      {filtered.length === 0 && readOnly && (
        <p
          style={{
            fontSize: 12,
            color: T.muted,
            fontStyle: "italic",
            textAlign: "center",
            padding: 16,
          }}
        >
          No quotes
        </p>
      )}

      {!readOnly && adding ? (
        <div style={ms.addForm}>
          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (text.trim()) {
                  patch([
                    ...items,
                    {
                      id: `m${Date.now()}`,
                      text: text.trim(),
                      source: source.trim() || "—",
                    },
                  ]);
                  setText("");
                  setSource("");
                  setAdding(false);
                }
              }
              if (e.key === "Escape") setAdding(false);
            }}
            placeholder="Quote or verse…"
            rows={2}
            style={ms.addTextarea}
          />
          <input
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Source (e.g. NIV, Rumi)"
            style={ms.addSourceInput}
          />
          <div style={ms.addActions}>
            <button
              onClick={() => {
                if (text.trim()) {
                  patch([
                    ...items,
                    {
                      id: `m${Date.now()}`,
                      text: text.trim(),
                      source: source.trim() || "—",
                    },
                  ]);
                  setText("");
                  setSource("");
                  setAdding(false);
                }
              }}
              style={ms.addBtn}
            >
              Add
            </button>
            <button onClick={() => setAdding(false)} style={ms.cancelBtn}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        !readOnly && (
          <button onClick={() => setAdding(true)} style={ms.addTrigger}>
            + Add quote
          </button>
        )
      )}
    </div>
  );
}
