import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { T, FONTS } from "@constants";

export function EditableWidgetTitle({
  widget,
  onUpdateTitle,
  color,
  inputStyle = {},
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [localTitle, setLocalTitle] = useState(widget.title || "");
  const inputRef = useRef(null);
  const measureRef = useRef(null);

  // Sync if parent updates the title from elsewhere
  useEffect(() => {
    setLocalTitle(widget.title || "");
  }, [widget.title]);

  // Helper to resize input to fit current text
  const updateWidth = () => {
    if (measureRef.current && inputRef.current) {
      measureRef.current.textContent = localTitle || " ";
      const width = measureRef.current.offsetWidth;
      inputRef.current.style.width = `${Math.max(width + 12, 40)}px`;
    }
  };

  // Set initial width before paint (prevents "very wide" flash)
  useLayoutEffect(() => {
    updateWidth();
  }, [localTitle]);

  // Update width on every keystroke when focused
  useEffect(() => {
    if (isFocused) {
      updateWidth();
    }
  }, [localTitle, isFocused]);

  const handleBlur = () => {
    setIsFocused(false);
    if (localTitle !== widget.title) {
      onUpdateTitle(localTitle);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      inputRef.current?.blur();
    }
  };

  const baseInputStyle = {
    fontSize: 11,
    color: T.primary,
    background: "transparent",
    border: "none",
    borderBottom:
      isFocused || isHovered
        ? `1px solid ${T.subtle}`
        : "1px solid transparent",
    transition: "border-color 0.2s ease",
    outline: "none",
    padding: "0 1px",
    fontFamily: FONTS.sans,
    fontWeight: 600,
    minWidth: "2ch",
    boxSizing: "content-box",
    ...inputStyle,
  };

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Hidden measuring span – same styles as input */}
      <span
        ref={measureRef}
        style={{
          position: "absolute",
          visibility: "hidden",
          whiteSpace: "pre",
          ...baseInputStyle,
        }}
      />
      <input
        ref={inputRef}
        value={localTitle}
        onChange={(e) => setLocalTitle(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder="Title"
        style={baseInputStyle}
      />
      <span
        style={{
          fontSize: 10,
          color: isFocused ? color : T.muted,
          opacity: isFocused ? 0.8 : isHovered ? 0.6 : 0.2,
          cursor: "pointer",
          transition: "opacity 0.2s, color 0.2s",
        }}
      >
        ✎
      </span>
    </div>

  );
}
