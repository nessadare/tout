// src/components/tiles/TileEditMenu.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { T, TILE_SIZES, ALL_TAGS } from "@constants";
import { focusProps } from "@utils/helpers";
import { TagChip } from "@components/ui/TagChip";
import { ConfirmModal } from "@components/modals/ConfirmModal";
import { menuStyles as styles } from "./TileEditMenu.styles";

// ----- Subcomponents -----
const TitleEditor = ({
  tile,
  editingTitle,
  setEditingTitle,
  titleInput,
  setTitleInput,
  onSave,
}) => {
  if (editingTitle) {
    return (
      <input
        autoFocus
        value={titleInput}
        onChange={(e) => setTitleInput(e.target.value)}
        onBlur={onSave}
        onKeyDown={(e) => e.key === "Enter" && onSave()}
        style={styles.input}
      />
    );
  }
  return (
    <div onClick={() => setEditingTitle(true)} style={styles.titleDisplay}>
      <span style={styles.titleText}>{tile.title}</span>
      <span style={styles.editIcon} title="Edit name">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke={T.muted}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      </span>
    </div>
  );
};

const ColorPicker = ({ currentColor, onSelect, isOpen, setIsOpen }) => {
  const colors = [
    { name: "Violet", value: T.violet },
    { name: "Rose", value: T.rose },
    { name: "Teal", value: T.teal },
    { name: "Lime", value: T.lime },
    { name: "Sky", value: T.sky },
    { name: "Amber", value: T.amber },
    { name: "Gold", value: T.gold },
  ];

  return (
    <div style={styles.section}>
      <button onClick={() => setIsOpen(!isOpen)} style={styles.pickerButton}>
        <span>COLOR</span>
        <div style={styles.colorPreview(currentColor)} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={styles.colorGrid}
          >
            {colors.map((color) => (
              <button
                key={color.value}
                onClick={() => {
                  onSelect(color.value);
                  setIsOpen(false);
                }}
                style={styles.colorOption(
                  color.value,
                  currentColor === color.value
                )}
                title={color.name}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const EmojiPicker = ({ currentEmoji, onSelect, isOpen, setIsOpen }) => {
  const emojis = ["∑", "✦", "◈", "⟁", "◉", "⬡", "◆", "∎", "⊕", "⬢", "◯", "⬟"];
  return (
    <div style={styles.section}>
      <button onClick={() => setIsOpen(!isOpen)} style={styles.pickerButton}>
        <span>ICON</span>
        <span style={{ fontSize: 16 }}>{currentEmoji}</span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={styles.emojiGrid}
          >
            {emojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => {
                  onSelect(emoji);
                  setIsOpen(false);
                }}
                style={styles.emojiOption(currentEmoji === emoji)}
              >
                {emoji}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SizePicker = ({ currentW, currentH, onSelect, isOpen, setIsOpen }) => {
  return (
    <div style={styles.section}>
      <button onClick={() => setIsOpen(!isOpen)} style={styles.pickerButton}>
        <span>SIZE</span>
        <span style={{ fontSize: 10, color: T.muted }}>
          {currentW}×{currentH}
        </span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={styles.sizeGrid}
          >
            {Object.entries(TILE_SIZES).map(([key, size]) => (
              <button
                key={key}
                onClick={() => {
                  onSelect(size.w, size.h);
                  setIsOpen(false);
                }}
                style={styles.sizeOption(
                  currentW === size.w && currentH === size.h
                )}
              >
                {size.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TagList = ({ tags, onTagToggle, availableTags }) => {
  return (
    <div style={styles.section}>
      <label style={styles.label}>TAGS</label>
      <div style={styles.tagsContainer}>
        {availableTags.map((tag) => {
          const active = tags?.includes(tag);
          return (
            <TagChip
              key={tag}
              tag={tag}
              xs
              active={active}
              onClick={() => onTagToggle(tag, active)}
              collapsed={null}
            />
          );
        })}
      </div>
    </div>
  );
};

const ActionButtons = ({ pinned, onTogglePin, onDelete }) => (
  <>
    <button onClick={onTogglePin} style={styles.actionButton(pinned)}>
      <span>{pinned ? "◆" : "◇"}</span>
      <span style={{ fontFamily: "monospace", letterSpacing: "0.08em" }}>
        {pinned ? "UNPIN TILE" : "PIN TILE"}
      </span>
    </button>
    <button onClick={onDelete} style={styles.actionButton(false, true)}>
      <span>🗑</span>
      <span style={{ fontFamily: "monospace", letterSpacing: "0.08em" }}>
        DELETE TILE
      </span>
    </button>
  </>
);

// ----- Main Component -----
export function TileEditMenu({ tile, onClose, onUpdate, onDelete, availableTags }) {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showSizePicker, setShowSizePicker] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(tile.title);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSaveTitle = () => {
    if (titleInput.trim()) {
      onUpdate?.({ ...tile, title: titleInput.trim() });
      setEditingTitle(false);
    }
  };

  const handleDeleteClick = () => setShowDeleteConfirm(true);
  const handleDeleteConfirm = () => {
    setShowDeleteConfirm(false);
    if (onDelete) onDelete();
    else onClose();
  };

  const handleTagToggle = (tag, active) => {
    const current = tile.tags || [];
    const next = active ? current.filter((t) => t !== tag) : [...current, tag];
    onUpdate?.({ ...tile, tags: next });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      style={styles.container}
    >
      <button onClick={onClose} style={styles.closeButton}>
        ✕
      </button>

      <div style={styles.section}>
        <label style={styles.label}>TILE NAME</label>
        <TitleEditor
          tile={tile}
          editingTitle={editingTitle}
          setEditingTitle={setEditingTitle}
          titleInput={titleInput}
          setTitleInput={setTitleInput}
          onSave={handleSaveTitle}
        />
      </div>

      <ColorPicker
        currentColor={tile.color}
        onSelect={(color) => onUpdate?.({ ...tile, color })}
        isOpen={showColorPicker}
        setIsOpen={setShowColorPicker}
      />

      <EmojiPicker
        currentEmoji={tile.emoji}
        onSelect={(emoji) => onUpdate?.({ ...tile, emoji })}
        isOpen={showEmojiPicker}
        setIsOpen={setShowEmojiPicker}
      />

      <SizePicker
        currentW={tile.w}
        currentH={tile.h}
        onSelect={(w, h) => onUpdate?.({ ...tile, w, h })}
        isOpen={showSizePicker}
        setIsOpen={setShowSizePicker}
      />

      <TagList tags={tile.tags} onTagToggle={handleTagToggle} availableTags={availableTags} />

      <div style={styles.divider} />

      <ActionButtons
        pinned={tile.pinned}
        onTogglePin={() => onUpdate?.({ ...tile, pinned: !tile.pinned })}
        onDelete={handleDeleteClick}
      />

      <ConfirmModal
        open={showDeleteConfirm}
        title="Delete tile?"
        message={`Delete "${tile.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      <p style={styles.footerNote}>Changes saved automatically.</p>
    </motion.div>
  );
}
