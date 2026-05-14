// src/components/modals/SandboxDrawer.jsx
import { useState, useRef, useEffect } from "react";
import { useDrag } from "@contexts/DragContext";
import { T, WIDGET_REGISTRY } from "@constants";
import { focusProps } from "@utils/helpers";
import { drawerStyles as styles } from "./SandboxDrawer.styles";

// ----- Pure helpers -----
const detectType = (text) => {
  if (text.startsWith("http://") || text.startsWith("https://")) return "link";
  return "task";
};

const defaultData = {
  task: { description: "", dueDate: null },
  note: { content: "" },
  resource: { title: "", url: "" },
  link: { url: "", title: "" },
  mediagrid: { items: [] },
  calendar: { eventTitle: "", date: null },
  map: { location: "" },
};

// ----- Subcomponents (internal) -----
const QuickMode = ({ quickText, setQuickText, onSubmit, inputRef }) => (
  <div style={styles.quickRow}>
    <input
      ref={inputRef}
      value={quickText}
      onChange={(e) => setQuickText(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && onSubmit()}
      placeholder="Paste link or write a note..."
      style={{ flex: 1, ...styles.inputStyle, marginBottom: 0 }}
    />
    <button onClick={onSubmit} style={styles.addButton}>
      +
    </button>
  </div>
);

const DetailedMode = ({
  selectedType,
  setSelectedType,
  formData,
  setFormData,
  onSubmit,
}) => {
  const renderFields = () => {
    switch (selectedType) {
      case "link":
        return (
          <>
            <input
              type="text"
              placeholder="URL *"
              value={formData.url || ""}
              onChange={(e) =>
                setFormData({ ...formData, url: e.target.value })
              }
              style={styles.inputStyle}
            />
            <input
              type="text"
              placeholder="Title (optional)"
              value={formData.title || ""}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              style={styles.inputStyle}
            />
          </>
        );
      case "task":
        return (
          <>
            <input
              type="text"
              placeholder="Task description *"
              value={formData.description || ""}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              style={styles.inputStyle}
            />
            <input
              type="date"
              placeholder="Due date"
              value={formData.dueDate || ""}
              onChange={(e) =>
                setFormData({ ...formData, dueDate: e.target.value })
              }
              style={styles.inputStyle}
            />
          </>
        );
      case "resource":
        return (
          <>
            <input
              type="text"
              placeholder="Title *"
              value={formData.title || ""}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              style={styles.inputStyle}
            />
            <input
              type="text"
              placeholder="URL"
              value={formData.url || ""}
              onChange={(e) =>
                setFormData({ ...formData, url: e.target.value })
              }
              style={styles.inputStyle}
            />
          </>
        );
      case "note":
        return (
          <textarea
            placeholder="Note content *"
            value={formData.content || ""}
            onChange={(e) =>
              setFormData({ ...formData, content: e.target.value })
            }
            style={{ ...styles.inputStyle, minHeight: 60, resize: "vertical" }}
          />
        );
      default:
        return (
          <div style={{ color: T.muted, fontSize: 11, padding: "8px 0" }}>
            No extra fields needed for this type
          </div>
        );
    }
  };

  return (
    <div>
      <select
        value={selectedType}
        onChange={(e) => setSelectedType(e.target.value)}
        style={{ ...styles.inputStyle, marginBottom: 12, cursor: "pointer" }}
      >
        <option value="auto">Choose type...</option>
        {Object.entries(WIDGET_REGISTRY).map(([type, wt]) => (
          <option key={type} value={type}>
            {wt.icon} {wt.label}
          </option>
        ))}
      </select>
      {selectedType !== "auto" && renderFields()}
      <button
        onClick={onSubmit}
        disabled={selectedType === "auto"}
        style={styles.detailedSubmit(selectedType === "auto")}
      >
        + Add {selectedType !== "auto" && WIDGET_REGISTRY[selectedType]?.label}
      </button>
    </div>
  );
};

const SandboxItem = ({ item, onDragStart, onDragEnd, onRemove }) => {
  let displayText = "";
  if (item.data) {
    if (item.type === "link") displayText = item.data.title || item.data.url;
    else if (item.type === "task") displayText = item.data.description;
    else if (item.type === "resource") displayText = item.data.title;
    else if (item.type === "note") displayText = item.data.content;
    else displayText = JSON.stringify(item.data);
  } else {
    displayText = item.text || "?";
  }
  const wt = WIDGET_REGISTRY[item.type] || { icon: "◈", color: T.muted };

  return (
    <div
      draggable="true"
      onDragStart={(e) => onDragStart(e, item)}
      onDragEnd={onDragEnd}
      style={{ ...styles.item, borderLeft: `2.5px solid ${wt.color}` }}
      onMouseEnter={(e) => (e.currentTarget.style.background = T.overlay)}
      onMouseLeave={(e) => (e.currentTarget.style.background = T.raised)}
    >
      <div style={styles.itemRow}>
        <span style={{ ...styles.itemIcon, color: wt.color }}>{wt.icon}</span>
        <p style={styles.itemText}>{displayText}</p>
      </div>
      <div style={styles.itemFooter}>
        <span>Drag to a tile</span>
        <button
          onClick={() => onRemove(item.id)}
          style={styles.deleteButton}
          onMouseEnter={(e) => (e.currentTarget.style.color = T.danger)}
          onMouseLeave={(e) => (e.currentTarget.style.color = T.muted)}
        >
          ✕
        </button>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
export function SandboxDrawer({
  open,
  items,
  onAddItem,
  onRemoveItem,
  onClose,
}) {
  const [mode, setMode] = useState("quick");
  const [selectedType, setSelectedType] = useState("auto");
  const [formData, setFormData] = useState({});
  const [quickText, setQuickText] = useState("");
  const inputRef = useRef();
  const { startDrag, endDrag } = useDrag();

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 220);
  }, [open]);

  useEffect(() => {
    if (selectedType !== "auto") setFormData(defaultData[selectedType] || {});
  }, [selectedType]);

  const handleQuickSubmit = () => {
    if (!quickText.trim()) return;
    const type = detectType(quickText);
    const data =
      type === "link"
        ? { url: quickText.trim(), title: quickText.trim() }
        : { description: quickText.trim() };
    onAddItem({
      id: `s${Date.now()}`,
      type,
      text: quickText.trim(),
      data,
      tags: [],
    });
    setQuickText("");
  };

  const handleDetailedSubmit = () => {
    if (selectedType === "auto") return;
    let isValid = false,
      displayText = "";
    switch (selectedType) {
      case "link":
        isValid = formData.url?.trim();
        displayText = formData.title || formData.url;
        break;
      case "task":
        isValid = formData.description?.trim();
        displayText = formData.description;
        break;
      case "resource":
        isValid = formData.title?.trim();
        displayText = formData.title;
        break;
      case "note":
        isValid = formData.content?.trim();
        displayText = formData.content;
        break;
      default:
        isValid = true;
        displayText = selectedType;
    }
    if (!isValid) return;
    onAddItem({
      id: `s${Date.now()}`,
      type: selectedType,
      text: displayText,
      data: { ...formData },
      tags: [],
    });
    setSelectedType("auto");
    setFormData({});
  };

  const handleDragStart = (e, item) => {
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData("sandbox-item", JSON.stringify(item));
    let plainText = item.text || "";
    if (item.data) {
      if (item.type === "note") plainText = item.data.content;
      else if (item.type === "link")
        plainText = item.data.url || item.data.title;
      else
        plainText =
          item.data.title || item.data.description || item.data.url || "";
    }
    e.dataTransfer.setData("text/plain", plainText);
    e.dataTransfer.setData("sandbox-item-id", item.id);
    let dragContent = item.text || "item";
    if (item.data) {
      if (item.type === "link") dragContent = item.data.url;
      else
        dragContent =
          item.data.title || item.data.content || item.data.description;
    }
    const dragImg = document.createElement("div");
    dragImg.textContent = dragContent;
    dragImg.style.position = "absolute";
    dragImg.style.top = "-1000px";
    dragImg.style.padding = "8px 12px";
    dragImg.style.background = T.overlay;
    dragImg.style.border = `2px solid ${T.violet}50`;
    dragImg.style.borderRadius = "8px";
    dragImg.style.color = T.primary;
    dragImg.style.fontSize = "12px";
    document.body.appendChild(dragImg);
    e.dataTransfer.setDragImage(dragImg, 0, 0);
    setTimeout(() => document.body.removeChild(dragImg), 0);
    startDrag("sandbox", item);
  };

  const handleDragEnd = () => endDrag();

  return (
    <div
      style={{
        ...styles.container,
        transform: open ? "translateX(0)" : "translateX(100%)",
        pointerEvents: open ? "auto" : "none",
      }}
    >
      <div style={styles.header}>
        <div style={styles.headerRow}>
          <div>
            <h2 style={styles.title}>Sandbox</h2>
            <p style={styles.subtitle}>Dump anything. Sort later.</p>
          </div>
          <button onClick={onClose} {...focusProps} style={styles.closeButton}>
            ✕
          </button>
        </div>
        <div style={styles.modeToggle}>
          <button
            onClick={() => setMode("quick")}
            style={styles.modeButton(mode === "quick")}
          >
            ✦ Quick dump
          </button>
          <button
            onClick={() => setMode("detailed")}
            style={styles.modeButton(mode === "detailed")}
          >
            ✦ Detailed
          </button>
        </div>
        {mode === "quick" ? (
          <QuickMode
            quickText={quickText}
            setQuickText={setQuickText}
            onSubmit={handleQuickSubmit}
            inputRef={inputRef}
          />
        ) : (
          <DetailedMode
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleDetailedSubmit}
          />
        )}
      </div>

      <div style={styles.itemList}>
        {items.length === 0 && (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>⧫</div>
            <p style={styles.emptyText}>
              No ideas waiting.
              <br />
              Add one above.
            </p>
          </div>
        )}
        {items.map((item) => (
          <SandboxItem
            key={item.id}
            item={item}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onRemove={onRemoveItem}
          />
        ))}
      </div>

      <div style={styles.footer}>
        {items.length} item{items.length !== 1 ? "s" : ""}· Drag to a tile to
        place
      </div>
    </div>
  );
}
