// src/components/widgets/NoteWidget.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { T, FONTS } from "@constants";
import { GhostItem } from "@components/ui/GhostItem";
import { noteStyles as styles } from "./NoteWidget.styles";

const SLASH_COMMANDS = [
  { label: "Heading 1", insert: "# " },
  { label: "Heading 2", insert: "## " },
  { label: "Bold", insert: "**bold**" },
  { label: "Italic", insert: "*italic*" },
  { label: "Code", insert: "`code`" },
  { label: "Divider", insert: "\n---\n" },
  { label: "Checklist", insert: "- [ ] " },
  { label: "Quote", insert: "> " },
];

const renderMarkdown = (text) => {
  if (!text) return null;
  const lines = text.split("\n");
  return lines.map((line, li) => {
    if (line.startsWith("# "))
      return (
        <div key={li} style={styles.mdH1}>
          {line.slice(2)}
        </div>
      );
    if (line.startsWith("## "))
      return (
        <div key={li} style={styles.mdH2}>
          {line.slice(3)}
        </div>
      );
    if (line === "---")
      return (
        <hr
          key={li}
          style={{
            border: "none",
            borderTop: `1px solid ${T.hairline}`,
            margin: "6px 0",
          }}
        />
      );
    if (line.startsWith("> "))
      return (
        <div
          key={li}
          style={{
            borderLeft: `3px solid ${T.gold}`,
            paddingLeft: 10,
            color: T.secondary,
            fontStyle: "italic",
            margin: "2px 0",
          }}
        >
          {line.slice(2)}
        </div>
      );
    if (line.startsWith("- [x] ") || line.startsWith("- [ ] ")) {
      const done = line.startsWith("- [x]");
      return (
        <div
          key={li}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            margin: "2px 0",
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 4,
              border: `1.5px solid ${done ? T.violet : T.hairline}`,
              background: done ? T.violet : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {done && <span style={{ color: T.void, fontSize: 8 }}>✓</span>}
          </div>
          <span
            style={{
              fontSize: 13,
              color: done ? T.muted : T.primary,
              textDecoration: done ? "line-through" : "none",
            }}
          >
            {line.slice(6)}
          </span>
        </div>
      );
    }
    // Inline formatting + link detection
    let remaining = line;
    const parts = [];
    let ki = 0;
    while (remaining) {
      const linkMatch = remaining.match(/^(https?:\/\/[^\s]+)/);
      if (linkMatch) {
        parts.push(
          <a
            key={ki++}
            href={linkMatch[0]}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: T.teal, textDecoration: "underline" }}
          >
            {linkMatch[0]}
          </a>
        );
        remaining = remaining.slice(linkMatch[0].length);
        continue;
      }
      const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
      const italicMatch = remaining.match(
        /(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/
      );
      const codeMatch = remaining.match(/`(.+?)`/);
      const matches = [
        boldMatch && { t: "b", m: boldMatch },
        italicMatch && { t: "i", m: italicMatch },
        codeMatch && { t: "c", m: codeMatch },
      ]
        .filter(Boolean)
        .sort((a, b) => a.m.index - b.m.index);
      if (!matches.length) {
        parts.push(<span key={ki++}>{remaining}</span>);
        break;
      }
      const first = matches[0];
      if (first.m.index > 0)
        parts.push(<span key={ki++}>{remaining.slice(0, first.m.index)}</span>);
      if (first.t === "b")
        parts.push(
          <strong key={ki++} style={{ fontWeight: 700 }}>
            {first.m[1]}
          </strong>
        );
      else if (first.t === "i")
        parts.push(
          <em key={ki++} style={{ fontStyle: "italic" }}>
            {first.m[1]}
          </em>
        );
      else
        parts.push(
          <code
            key={ki++}
            style={{
              background: T.overlay,
              color: T.teal,
              borderRadius: 4,
              padding: "1px 5px",
              fontSize: "0.9em",
            }}
          >
            {first.m[1]}
          </code>
        );
      remaining = remaining.slice(first.m.index + first.m[0].length);
    }
    return (
      <div key={li} style={{ margin: "2px 0", lineHeight: 1.65 }}>
        {parts}
      </div>
    );
  });
};

const FormatToolbar = ({ onAction }) => (
  <div style={styles.toolbar}>
    {[
      { label: "B", action: () => onAction("**", "**", "bold") },
      { label: "I", action: () => onAction("*", "*", "italic") },
      { label: "`", action: () => onAction("`", "`", "code") },
      { label: "H1", action: () => onAction("# ", "", "Heading") },
    ].map((b) => (
      <button
        key={b.label}
        onMouseDown={(e) => {
          e.preventDefault();
          b.action();
        }}
        style={styles.toolbarBtn}
      >
        {b.label}
      </button>
    ))}
  </div>
);

export function NoteWidget({ widget, onUpdate, readOnly = false }) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(widget.data?.content || "");
  const [saveStatus, setSaveStatus] = useState("saved");
  const [slashMenu, setSlashMenu] = useState(null);
  const taRef = useRef(null);
  const saveTimer = useRef(null);

  useEffect(() => {
    if (editing && !readOnly) taRef.current?.focus();
  }, [editing, readOnly]);

  const handleChange = useCallback(
    (val) => {
      if (readOnly) return;
      setContent(val);
      setSaveStatus("unsaved");
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        setSaveStatus("saving");
        setTimeout(() => {
          onUpdate?.({
            ...widget,
            data: {
              ...widget.data,
              content: val,
              updatedAt: new Date().toISOString(),
            },
          });
          setSaveStatus("saved");
        }, 300);
      }, 800);
    },
    [widget, onUpdate, readOnly]
  );

  const applySlash = (cmd) => {
    const ta = taRef.current;
    const cursor = ta?.selectionStart || 0;
    const next =
      content.slice(0, slashMenu.index) + cmd.insert + content.slice(cursor);
    setSlashMenu(null);
    handleChange(next);
    requestAnimationFrame(() => {
      ta?.focus();
      const pos = slashMenu.index + cmd.insert.length;
      ta?.setSelectionRange(pos, pos);
    });
  };

  const exportNote = () => {
    const blob = new Blob([content], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "note.md";
    a.click();
  };

  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const chars = content.length;
  const lastEdited = widget.data?.updatedAt
    ? (() => {
        const d = new Date(widget.data.updatedAt);
        const diff = Date.now() - d.getTime();
        if (diff < 60000) return "just now";
        if (diff < 3600000) return `${Math.round(diff / 60000)}m ago`;
        return `${Math.round(diff / 3600000)}h ago`;
      })()
    : null;

  if (readOnly) {
    return (
      <div style={styles.container}>
        <div style={styles.editorWrapper(false)}>
          <div style={styles.preview}>
            {content ? (
              renderMarkdown(content)
            ) : (
              <span style={styles.placeholder}>Empty note</span>
            )}
          </div>
          <div style={styles.statsBar}>
            <span style={styles.statText}>{words} words</span>
            <span style={styles.statDot}>·</span>
            <span style={styles.statText}>{chars} chars</span>
            {lastEdited && (
              <>
                <span style={styles.statDot}>·</span>
                <span style={styles.statText}>Edited {lastEdited}</span>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Editable version
  const onFormat = (prefix, suffix, placeholder) => {
    const ta = taRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const selected = value.slice(s, e) || placeholder;
    const next =
      value.slice(0, s) + prefix + selected + suffix + value.slice(e);
    handleChange(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(
        s + prefix.length,
        s + prefix.length + selected.length
      );
    });
  };

  return (
    <div style={styles.container}>
      <div
        style={styles.editorWrapper(editing)}
        onClick={() => setEditing(true)}
      >
        {editing && <FormatToolbar onAction={onFormat} />}
        {editing ? (
          <div style={{ position: "relative" }}>
            <textarea
              ref={taRef}
              value={content}
              onChange={(e) => handleChange(e.target.value)}
              onBlur={() => {
                setEditing(false);
                setSlashMenu(null);
              }}
              placeholder="Write anything… type / for commands"
              style={styles.textarea}
            />
            {slashMenu && (
              <div
                style={{
                  position: "absolute",
                  left: 13,
                  top: "100%",
                  zIndex: 99,
                  background: T.surface,
                  border: `1px solid ${T.hairline}`,
                  borderRadius: 8,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                  minWidth: 160,
                }}
              >
                {slashMenu.matches.map((cmd) => (
                  <button
                    key={cmd.label}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      applySlash(cmd);
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "7px 12px",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 12.5,
                      color: T.primary,
                    }}
                  >
                    {cmd.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={styles.preview}>
            {content ? (
              renderMarkdown(content)
            ) : (
              <span style={styles.placeholder}>
                Click to write… type / for commands
              </span>
            )}
          </div>
        )}
        <div style={styles.statsBar}>
          <span style={styles.statText}>{words} words</span>
          <span style={styles.statDot}>·</span>
          <span style={styles.statText}>{chars} chars</span>
          {lastEdited && (
            <>
              <span style={styles.statDot}>·</span>
              <span style={styles.statText}>Edited {lastEdited}</span>
            </>
          )}
          <span
            style={{
              marginLeft: "auto",
              fontSize: 10.5,
              color:
                saveStatus === "saved"
                  ? T.teal
                  : saveStatus === "saving"
                    ? T.gold
                    : T.muted,
            }}
          >
            {saveStatus === "saved"
              ? "Saved"
              : saveStatus === "saving"
                ? "Saving…"
                : "Unsaved"}
          </span>
          <button
            onClick={exportNote}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: T.muted,
              fontSize: 11,
              marginLeft: 6,
            }}
          >
            ↓
          </button>
        </div>
      </div>
    </div>
  );
}
