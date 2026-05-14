// src/components/modals/CreateTileModal.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { T, WIDGET_REGISTRY, FONTS } from "@constants";
import { TagChip } from "@components/ui/TagChip";
import { modalStyles as styles } from "./CreateTileModal.styles";

const TitleInput = ({ value, onChange, onSubmit }) => (
  <input
    autoFocus
    value={value}
    onChange={(e) => onChange(e.target.value)}
    onKeyDown={(e) => e.key === "Enter" && onSubmit()}
    placeholder="Tile title"
    style={styles.input}
    onFocus={(e) => (e.currentTarget.style.borderColor = T.gold)}
    onBlur={(e) => (e.currentTarget.style.borderColor = T.hairline)}
  />
);

const WidgetSelector = ({ selectedType, onSelect }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    {Object.entries(WIDGET_REGISTRY).map(([type, wt]) => (
      <div
        key={type}
        onClick={() => onSelect(type)}
        style={styles.widgetOption(selectedType === type, wt.color)}
      >
        <span style={styles.widgetIcon(wt.color)}>{wt.icon}</span>
        <div style={{ flex: 1 }}>
          <div style={styles.widgetLabel}>{wt.label}</div>
          <div style={styles.widgetDesc}>{wt.desc}</div>
        </div>
        {selectedType === type && (
          <span style={styles.widgetCheck(wt.color)}>✓</span>
        )}
      </div>
    ))}
  </div>
);

const TagSelector = ({ selectedTags, onToggleTag, availableTags }) => (
  <div style={styles.tagsContainer}>
    {availableTags.map((tag) => (
      <TagChip
        key={tag}
        tag={tag}
        xs
        active={selectedTags.includes(tag)}
        onClick={() => onToggleTag(tag)}
      />
    ))}
  </div>
);

const ModalActions = ({ onCancel, onSubmit }) => (
  <div style={styles.buttonRow}>
    <button onClick={onCancel} style={styles.cancelButton}>
      Cancel
    </button>
    <button onClick={onSubmit} style={styles.submitButton}>
      Create Tile →
    </button>
  </div>
);

export function CreateTileModal({ open, onClose, onCreate, availableTags }) {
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

  const handleTagToggle = (tag) =>
    setSel((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );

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
            style={styles.backdrop}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: "-50%", x: "-50%" }}
            animate={{ opacity: 1, scale: 1, y: "-50%", x: "-50%" }}
            exit={{ opacity: 0, scale: 0.95, y: "-50%", x: "-50%" }}
            transition={{ duration: 0.18 }}
            style={styles.container}
          >
            <h2 style={styles.title}>New Tile</h2>
            <p style={styles.subtitle}>
              Give it a name and pick a starting type.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              <TitleInput value={title} onChange={setTitle} onSubmit={submit} />
              <div>
                <p style={styles.sectionLabel}>Start with a widget</p>
                <WidgetSelector selectedType={baseWidget} onSelect={setBase} />
              </div>
              <div>
                <p style={styles.sectionLabel}>Add tags (optional)</p>
                <TagSelector
                  selectedTags={selTags}
                  onToggleTag={handleTagToggle}
                  availableTags={availableTags}
                />
              </div>
              <ModalActions onCancel={onClose} onSubmit={submit} />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
