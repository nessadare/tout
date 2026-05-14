import { useState, useEffect, useRef } from "react";
import { T } from "@constants";
import { GhostItem } from "@components/ui/GhostItem";
import { noteStyles as styles } from "./NoteWidget.styles";

export function NoteWidget({ widget, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(widget.data.content || "");
  const ghosts = (widget.ghosts || []).filter((g) => g.status === "proposed");
  const taRef = useRef(null);

  useEffect(() => {
    if (editing) taRef.current?.focus();
  }, [editing]);

  const saveAndClose = () => {
    setEditing(false);
    onUpdate({ ...widget, data: { ...widget.data, content } });
  };

  const acceptGhost = (ghost) => {
    onUpdate({
      ...widget,
      ghosts: (widget.ghosts || []).filter((g) => g.id !== ghost.id),
    });
  };

  const dismissGhost = (ghostId) => {
    onUpdate({
      ...widget,
      ghosts: (widget.ghosts || []).filter((g) => g.id !== ghostId),
    });
  };

  return (
    <div style={styles.container}>
      <div
        style={styles.editorWrapper(editing)}
        onClick={() => setEditing(true)}
      >
        {editing ? (
          <textarea
            ref={taRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={saveAndClose}
            style={styles.textarea}
          />
        ) : (
          <div style={styles.preview}>
            {content || (
              <span style={styles.placeholder}>Click to write...</span>
            )}
          </div>
        )}
      </div>

      {ghosts.length > 0 && (
        <div style={styles.ghostsSection}>
          <div style={styles.ghostsLabel}>Suggestions</div>
          {ghosts.map((g) => (
            <GhostItem
              key={g.id}
              ghost={g}
              onAccept={() => acceptGhost(g)}
              onDismiss={() => dismissGhost(g.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
