// src/components/widgets/ResourceWidget.jsx
import { useState } from "react";
import { T } from "@constants";
import { GhostItem } from "@components/ui/GhostItem";
import { resourceStyles as styles } from "./ResourceWidget.styles";

const StarRating = ({ rating, onChange, readOnly }) => (
  <div style={{ display: "flex", gap: 1 }}>
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        onClick={(e) => {
          e.stopPropagation();
          if (!readOnly) onChange(n === rating ? 0 : n);
        }}
        style={{
          background: "none",
          border: "none",
          cursor: readOnly ? "default" : "pointer",
          padding: 0,
          fontSize: 12,
          lineHeight: 1,
          color: n <= rating ? T.gold : T.hairline,
          transition: "color 0.1s",
          outline: "none",
        }}
      >
        ★
      </button>
    ))}
  </div>
);

const Favicon = ({ url }) => {
  let domain = null;
  try {
    domain = new URL(url?.startsWith("http") ? url : `https://${url}`).hostname;
  } catch {}
  if (!domain) return null;
  return (
    <img
      src={`https://www.google.com/s2/favicons?domain=${domain}&sz=16`}
      style={{ width: 16, height: 16, borderRadius: 3, flexShrink: 0 }}
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  );
};

const ResourceCard = ({ item, onDelete, onRatingChange, readOnly }) => {
  const [hovered, setHovered] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState(item.note || "");

  const handleRating = (r) => {
    if (!readOnly) onRatingChange(item.id, r);
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={styles.card(hovered)}
    >
      <div style={styles.cardClickable}>
        {item.url && <Favicon url={item.url} />}
        <div style={styles.cardContent}>
          <div style={styles.cardTitle}>{item.title}</div>
          {item.subtitle && (
            <div style={styles.cardSubtitle}>{item.subtitle}</div>
          )}
        </div>
        <div style={styles.cardMeta}>
          {item.tag && <span style={styles.tag}>{item.tag}</span>}
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              style={styles.linkIcon}
            >
              ↗
            </a>
          )}
        </div>
      </div>
      <div style={styles.cardFooter}>
        <StarRating
          rating={item.rating || 0}
          onChange={handleRating}
          readOnly={readOnly}
        />
        {!readOnly && (
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => setNoteOpen((x) => !x)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: noteOpen ? T.gold : T.muted,
                fontSize: 11,
              }}
            >
              {noteOpen ? "Hide note" : "Note"}
            </button>
            {hovered && (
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
                  fontSize: 11,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = T.danger)}
                onMouseLeave={(e) => (e.currentTarget.style.color = T.muted)}
              >
                Remove
              </button>
            )}
          </div>
        )}
      </div>
      {noteOpen && !readOnly && (
        <div style={{ padding: "0 12px 10px" }}>
          <textarea
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              onRatingChange(item.id, item.rating, e.target.value);
            }}
            placeholder="Add a note…"
            rows={2}
            style={styles.addInput}
          />
        </div>
      )}
      {readOnly && item.note && (
        <div
          style={{ padding: "0 12px 10px", fontSize: 11, color: T.secondary }}
        >
          {item.note}
        </div>
      )}
    </div>
  );
};

const AddResourceForm = ({ onAdd, onCancel }) => {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [tag, setTag] = useState("");
  const fs = useFocusStyle();

  const handleSubmit = () => {
    if (!title.trim()) return;
    let hostname = "";
    if (url.trim()) {
      try {
        hostname = new URL(
          url.trim().startsWith("http") ? url.trim() : `https://${url.trim()}`
        ).hostname.replace("www.", "");
      } catch {}
    }
    onAdd({
      id: `r${Date.now()}`,
      title: title.trim(),
      subtitle: hostname,
      url: url.trim(),
      tag: tag.trim() || undefined,
      rating: 0,
    });
    setTitle("");
    setUrl("");
    setTag("");
  };

  return (
    <div style={styles.addForm}>
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSubmit();
          if (e.key === "Escape") onCancel();
        }}
        placeholder="Name or paste a URL…"
        style={styles.addInput}
        {...fs}
      />
      {title && (
        <>
          <div style={styles.addRow}>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="URL (optional)"
              style={styles.addInput}
              {...fs}
            />
            <input
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="Tag"
              style={{ ...styles.addInput, width: 90, flexShrink: 0 }}
              {...fs}
            />
          </div>
          <div style={styles.addActions}>
            <button onClick={handleSubmit} style={styles.addBtn}>
              Add resource
            </button>
            <button onClick={onCancel} style={styles.cancelBtn}>
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
};

// Helper for focus styles
function useFocusStyle(accent = T.gold) {
  return {
    onFocus: (e) => {
      e.currentTarget.style.borderColor = accent;
    },
    onBlur: (e) => {
      e.currentTarget.style.borderColor = T.hairline;
    },
  };
}

export function ResourceWidget({ widget, onUpdate, readOnly = false }) {
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState(null);
  const [sort, setSort] = useState("added");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [tag, setTag] = useState("");
  const fs = useFocusStyle();

  const items = widget.data?.items || [];
  const tags = [...new Set(items.map((i) => i.tag).filter(Boolean))];

  const filtered = items
    .filter(
      (i) =>
        !search ||
        i.title.toLowerCase().includes(search.toLowerCase()) ||
        (i.tag || "").toLowerCase().includes(search.toLowerCase())
    )
    .filter((i) => !activeTag || i.tag === activeTag)
    .sort((a, b) =>
      sort === "rating"
        ? (b.rating || 0) - (a.rating || 0)
        : sort === "alpha"
          ? a.title.localeCompare(b.title)
          : 0
    );

  const onUpdateItems = (newItems) =>
    onUpdate?.({ ...widget, data: { ...widget.data, items: newItems } });

  const addItem = (item) => {
    onUpdateItems([...items, item]);
    setAdding(false);
  };

  return (
    <div style={styles.container}>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search…"
          style={{
            ...styles.addInput,
            flex: 1,
            padding: "5px 9px",
            fontSize: 12,
          }}
          {...fs}
        />
        {["added", "rating", "alpha"].map((s) => (
          <button
            key={s}
            onClick={() => setSort(s)}
            style={{
              padding: "4px 10px",
              borderRadius: 6,
              fontSize: 11.5,
              background: sort === s ? `${T.gold}18` : "none",
              color: sort === s ? T.gold : T.muted,
              border: `1px solid ${sort === s ? T.gold : T.hairline}`,
              cursor: "pointer",
              outline: "none",
            }}
          >
            {s === "added" ? "Recent" : s === "rating" ? "Rating" : "A–Z"}
          </button>
        ))}
      </div>
      {tags.length > 0 && !readOnly && (
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTag(activeTag === t ? null : t)}
              style={{
                padding: "2px 8px",
                borderRadius: 40,
                fontSize: 10.5,
                background: activeTag === t ? `${T.teal}18` : "none",
                color: activeTag === t ? T.teal : T.muted,
                border: `1px solid ${activeTag === t ? T.teal : T.hairline}`,
                cursor: "pointer",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 && items.length === 0 && !readOnly && (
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
            Add your first resource — a link, place, or reference.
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
          No resources
        </p>
      )}

      {filtered.map((item) => (
        <ResourceCard
          key={item.id}
          item={item}
          onDelete={(id) => onUpdateItems(items.filter((i) => i.id !== id))}
          onRatingChange={(id, rating, note) =>
            onUpdateItems(
              items.map((i) =>
                i.id === id
                  ? { ...i, rating, ...(note !== undefined ? { note } : {}) }
                  : i
              )
            )
          }
          readOnly={readOnly}
        />
      ))}

      {!readOnly && adding ? (
        <AddResourceForm onAdd={addItem} onCancel={() => setAdding(false)} />
      ) : (
        !readOnly && (
          <button onClick={() => setAdding(true)} style={styles.addTrigger}>
            + Add resource
          </button>
        )
      )}
    </div>
  );
}
