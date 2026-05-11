import { T } from "@constants";
import { focusProps } from "@utils/helpers";
import { useRef, useEffect } from "react";

export function TagChip({
  tag,
  active,
  onClick,
  xs = false,
  onMouseEnter,
  onMouseLeave,
  collapsed,
  isEditing = false,
  isRenaming = false,
  renameValue = "",
  onRenameConfirm,
  onRenameCancel,
  onDelete,
  dragHandle = false,
  onDoubleClick,
  styleOverride = {},
}) {
  const editableRef = useRef(null);

  // Focus and select text when entering rename mode
  useEffect(() => {
    if (isRenaming && editableRef.current) {
      editableRef.current.focus();
      const range = document.createRange();
      const sel = window.getSelection();
      range.selectNodeContents(editableRef.current);
      range.collapse(false);
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [isRenaming]);

  const handleBlur = () => {
    if (isRenaming) {
      const newName = editableRef.current?.innerText.trim() || "";
      if (newName && onRenameConfirm) onRenameConfirm(newName);
      else if (onRenameCancel) onRenameCancel();
    }
  };

  const handleKeyDown = (e) => {
    if (!isRenaming) return;
    if (e.key === "Enter") {
      e.preventDefault();
      handleBlur();
    }
    if (e.key === "Escape") {
      e.preventDefault();
      if (onRenameCancel) onRenameCancel();
    }
  };

  const commonStyles = {
    display: "inline-flex",
    alignItems: "center",
    padding: isRenaming ? (xs ? "2px 7px" : "3px 9px") : isEditing ? "0px 9px" : "0px",
    gap: isRenaming ? 4 : 0,
    borderRadius: 999,
    background: active ? T.gold : T.subtle,
    color: active ? T.void : T.secondary,
    border: isRenaming
      ? `1px solid ${T.focus}`
      : active
        ? `1px solid rgba(228,184,74,0.45)`
        : "1px solid transparent",
    transition: "background 0.15s ease, border 0.15s ease, color 0.15s ease",
    cursor: "default",
    flexShrink: 0,
  };

  // The inner element (button or contentEditable span)
  const innerElement = isRenaming ? (
    <span
      ref={editableRef}
      contentEditable
      suppressContentEditableWarning
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      style={{
        background: "transparent",
        border: "none",
        outline: "none",
        fontSize: xs ? 9 : 10,
        fontFamily: "'JetBrains Mono', monospace",
        fontWeight: 700,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        color: active ? T.void : T.primary,
        padding: 0,
        minWidth: "4ch",
        whiteSpace: "nowrap",
      }}
    >
      {renameValue}
    </span>
  ) : (
    <button
      onClick={onClick}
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

  return (
    <div
      style={{...commonStyles, ...styleOverride}}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onDoubleClick={onDoubleClick}
    >
      {dragHandle && (
        <span style={{ fontSize: xs ? 8 : 10, color: T.muted, cursor: "grab" }}>
          ⠿
        </span>
      )}
      {innerElement}
      {isEditing && onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: xs ? 8 : 10,
            color: T.muted,
            padding: "0 0 0 4px",
            transition: "color 0.2s",
            lineHeight: 1,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = T.danger)}
          onMouseLeave={(e) => (e.currentTarget.style.color = T.muted)}
          title="Delete"
        >
          ✕
        </button>
      )}
    </div>
  );
}
