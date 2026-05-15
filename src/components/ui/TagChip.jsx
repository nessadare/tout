// src/components/ui/TagChip.jsx
import { T, FONTS } from "@constants"; // added FONTS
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
    // display: "inline-flex",
    alignItems: "center",
    padding: isRenaming
      ? xs
        ? "2px 7px"
        : "3px 9px"
      : isEditing
        ? "0px 9px"
        : "0px",
    gap: isRenaming ? 4 : 0,
    borderRadius: 999,
    background: active ? T.gold : T.raised,
    color: active ? T.void : T.secondary,
    border: isRenaming
      ? `1px solid ${T.gold}`
      : active
        ? `1px solid ${T.gold}40`
        : `1px solid ${T.hairline}`,
    transition: "background 0.15s ease, border 0.15s ease, color 0.15s ease",
    cursor: "default",
    flexShrink: 0,
    fontFamily: FONTS.sans, // added base font
    fontSize: xs ? 10 : 11, // slightly larger for readability
    fontWeight: 600,
    textTransform: "none", // removed uppercase
    letterSpacing: "normal", // removed tracking
  };

  const innerElement = isRenaming ? (
    <span
      className="editable-title-input"
      ref={editableRef}
      contentEditable
      suppressContentEditableWarning
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      style={{
        background: "transparent",
        border: "none",
        outline: "none",
        fontSize: xs ? 10 : 11,
        fontFamily: FONTS.sans, // changed from monospace
        fontWeight: 600,
        color: active ? T.void : T.primary,
        padding: 0,
        minWidth: "4ch",
        whiteSpace: "nowrap",
        boxShadow: "none",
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
        fontSize: xs ? 10 : 11,
        fontFamily: FONTS.sans, // changed from monospace
        fontWeight: 600,
        background: active ? T.gold : T.raised,
        color: active ? T.void : T.secondary,
        border: isEditing
          ? "none"
          : active
            ? `1px solid ${T.gold}40`
            : `1px solid ${T.hairline}`,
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
      style={{ ...commonStyles, ...styleOverride }}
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
            fontFamily: FONTS.sans, // added for consistency
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = T.danger)}
          onMouseLeave={(e) => (e.currentTarget.style.color = T.muted)}
          title="Delete"
        >
          ✕
        </button>
      )}
      <style>
        {`
          .editable-title-input:focus-visible {
            box-shadow: none !important;
            outline: none;
          }
        `}
      </style>
    </div>
  );
}
