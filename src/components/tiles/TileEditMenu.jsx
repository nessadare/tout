import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { T, TILE_SIZES, ALL_TAGS } from "@constants";
import { focusProps } from "@utils/helpers";
import { TagChip } from "@components/ui/TagChip";
import { ConfirmModal } from "@components/modals/ConfirmModal";

export function TileEditMenu({ tile, onClose, onUpdate, onDelete }) {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showSizePicker, setShowSizePicker] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(tile.title);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const colors = [
    { name: "Violet", value: T.violet },
    { name: "Rose", value: T.rose },
    { name: "Teal", value: T.teal },
    { name: "Lime", value: T.lime },
    { name: "Sky", value: T.sky },
    { name: "Amber", value: T.amber },
    { name: "Gold", value: T.gold },
  ];

  const emojis = ["∑", "✦", "◈", "⟁", "◉", "⬡", "◆", "∎", "⊕", "⬢", "◯", "⬟"];

  const handleSaveTitle = () => {
    if (titleInput.trim()) {
      const newTitle = titleInput.trim();
      onUpdate?.({ ...tile, title: newTitle });
      setEditingTitle(false);
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = () => {
    setShowDeleteConfirm(false);
    if (onDelete) onDelete();
    else onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      style={{
        position: "absolute",
        top: 50,
        right: 10,
        width: 240,
        background: T.overlay,
        border: `1px solid ${T.active}`,
        borderRadius: 12,
        padding: 12,
        boxShadow: "0 8px 32px rgba(0,0,0,0.8)",
        zIndex: 100,
      }}
    >
      {/* add exit button */}
      <button
        onClick={onClose}
        style={{
          position: "absolute",
          top: 8,
          right: 8,
          background: T.raised,
          border: `1px solid ${T.subtle}`,
          borderRadius: 6,
          padding: "4px 8px",
          color: T.primary,
          fontSize: 11,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "monospace",
          letterSpacing: "0.08em",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = T.overlay)}
        onMouseLeave={(e) => (e.currentTarget.style.background = T.raised)}
      >
        ✕
      </button>
      {/* Title Edit */}
      <div style={{ marginBottom: 12 }}>
        <label
          style={{
            fontSize: 9,
            color: T.muted,
            fontFamily: "monospace",
            letterSpacing: "0.08em",
          }}
        >
          TILE NAME
        </label>
        {editingTitle ? (
          <input
            autoFocus
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            onBlur={handleSaveTitle}
            onKeyDown={(e) => e.key === "Enter" && handleSaveTitle()}
            style={{
              width: "100%",
              marginTop: 4,
              padding: "6px 8px",
              background: T.raised,
              border: `1px solid ${T.focus}`,
              borderRadius: 6,
              color: T.primary,
              fontSize: 12,
              outline: "none",
              fontFamily: "monospace",
            }}
          />
        ) : (
          <div
            onClick={() => setEditingTitle(true)}
            style={{
              marginTop: 4,
              padding: "6px 8px",
              background: T.raised,
              border: `1px solid ${T.subtle}`,
              borderRadius: 6,
              color: T.primary,
              fontSize: 12,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 6,
              fontFamily: "monospace",
            }}
          >
            <span
              style={{
                flex: 1,
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {tile.title}
            </span>
            <span
              style={{ flexShrink: 0, display: "flex", alignItems: "center" }}
              title="Edit name"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke={T.muted}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </span>
          </div>
        )}
      </div>

      {/* Color Picker */}
      <div style={{ marginBottom: 12 }}>
        <button
          onClick={() => setShowColorPicker(!showColorPicker)}
          style={{
            width: "100%",
            padding: "8px",
            background: T.raised,
            border: `1px solid ${T.subtle}`,
            borderRadius: 6,
            color: T.primary,
            fontSize: 11,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: "monospace",
            letterSpacing: "0.08em",
          }}
        >
          <span>COLOR</span>
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: 4,
              background: tile.color,
              border: `1px solid ${T.subtle}`,
            }}
          />
        </button>

        <AnimatePresence>
          {showColorPicker && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 6,
                marginTop: 6,
                overflow: "hidden",
              }}
            >
              {colors.map((color) => (
                <button
                  key={color.value}
                  onClick={() => {
                    onUpdate?.({ ...tile, color: color.value });
                    setShowColorPicker(false);
                  }}
                  style={{
                    width: "100%",
                    height: 32,
                    background: color.value,
                    border:
                      tile.color === color.value
                        ? `2px solid ${T.primary}`
                        : `1px solid ${T.subtle}`,
                    borderRadius: 6,
                    cursor: "pointer",
                  }}
                  title={color.name}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Emoji Picker */}
      <div style={{ marginBottom: 12 }}>
        <button
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          style={{
            width: "100%",
            padding: "8px",
            background: T.raised,
            border: `1px solid ${T.subtle}`,
            borderRadius: 6,
            color: T.primary,
            fontSize: 11,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: "monospace",
            letterSpacing: "0.08em",
          }}
        >
          <span>ICON</span>
          <span style={{ fontSize: 16 }}>{tile.emoji}</span>
        </button>

        <AnimatePresence>
          {showEmojiPicker && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(6, 1fr)",
                gap: 4,
                marginTop: 6,
                overflow: "hidden",
              }}
            >
              {emojis.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    onUpdate?.({ ...tile, emoji });
                    setShowEmojiPicker(false);
                  }}
                  style={{
                    padding: 8,
                    background: tile.emoji === emoji ? T.gold20 : T.raised,
                    border: `1px solid ${tile.emoji === emoji ? T.gold : T.subtle}`,
                    borderRadius: 6,
                    fontSize: 16,
                    cursor: "pointer",
                  }}
                >
                  {emoji}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Size Picker */}
      <div style={{ marginBottom: 12 }}>
        <button
          onClick={() => setShowSizePicker(!showSizePicker)}
          style={{
            width: "100%",
            padding: "8px",
            background: T.raised,
            border: `1px solid ${T.subtle}`,
            borderRadius: 6,
            color: T.primary,
            fontSize: 11,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: "monospace",
            letterSpacing: "0.08em",
          }}
        >
          <span>SIZE</span>
          <span style={{ fontSize: 10, color: T.muted }}>
            {tile.w}×{tile.h}
          </span>
        </button>

        <AnimatePresence>
          {showSizePicker && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                marginTop: 6,
                overflow: "hidden",
              }}
            >
              {Object.entries(TILE_SIZES).map(([key, size]) => (
                <button
                  key={key}
                  onClick={() => {
                    onUpdate?.({ ...tile, w: size.w, h: size.h });
                    setShowSizePicker(false);
                  }}
                  style={{
                    padding: "6px 8px",
                    background:
                      tile.w === size.w && tile.h === size.h
                        ? T.gold20
                        : T.raised,
                    border: `1px solid ${tile.w === size.w && tile.h === size.h ? T.gold : T.subtle}`,
                    borderRadius: 6,
                    color: T.primary,
                    fontSize: 10,
                    cursor: "pointer",
                    textAlign: "left",
                    fontFamily: "monospace",
                  }}
                >
                  {size.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tags */}
      <div style={{ marginBottom: 12 }}>
        <label
          style={{
            fontSize: 9,
            color: T.muted,
            fontFamily: "monospace",
            letterSpacing: "0.08em",
          }}
        >
          TAGS
        </label>
        <div
          style={{
            marginTop: 4,
            display: "flex",
            flexWrap: "wrap",
            gap: 4,
          }}
        >
          {ALL_TAGS.map((tag) => {
            const active = tile.tags?.includes(tag);
            return (
              <TagChip
                key={tag}
                tag={tag}
                xs
                active={active}
                onClick={() => {
                  const current = tile.tags || [];
                  const next = active
                    ? current.filter((t) => t !== tag)
                    : [...current, tag];
                  onUpdate?.({ ...tile, tags: next });
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                collapsed={null}
              />
            );
          })}
        </div>
      </div>

      <div style={{ height: 1, background: T.hairline, margin: "8px 0" }} />

      {/* Actions */}
      <button
        onClick={() => onUpdate?.({ ...tile, pinned: !tile.pinned })}
        style={{
          width: "100%",
          padding: "8px",
          marginBottom: 6,
          background: tile.pinned ? T.gold20 : T.raised,
          border: `1px solid ${tile.pinned ? T.gold : T.subtle}`,
          borderRadius: 6,
          color: tile.pinned ? T.gold : T.primary,
          fontSize: 11,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span>{tile.pinned ? "◆" : "◇"}</span>
        <span style={{ fontFamily: "monospace", letterSpacing: "0.08em" }}>
          {tile.pinned ? "UNPIN TILE" : "PIN TILE"}
        </span>
      </button>

      <button
        onClick={handleDeleteClick}
        style={{
          width: "100%",
          padding: "8px",
          background: `${T.danger}18`,
          border: `1px solid ${T.danger}30`,
          borderRadius: 6,
          color: T.danger,
          fontSize: 11,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span>🗑</span>
        <span style={{ fontFamily: "monospace", letterSpacing: "0.08em" }}>
          DELETE TILE
        </span>
      </button>

      <ConfirmModal
        open={showDeleteConfirm}
        title="Delete tile?"
        message={`Delete "${tile.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowDeleteConfirm(false)}
      />
      <p
        style={{
          fontSize: 9,
          color: T.muted,
          fontFamily: "monospace",
          letterSpacing: "0.08em",
          textAlign: "center",
          fontStyle: "italic",
          marginBottom: 0,
        }}
      >
        Changes saved automatically.
      </p>
    </motion.div>
  );
}
