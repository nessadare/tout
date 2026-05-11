import { useState, useRef, useEffect } from "react";
import { useDrag } from "@contexts/DragContext";
import { T, WIDGET_REGISTRY } from "@constants";
import { focusProps } from "@utils/helpers";

// Helper to auto‑detect type from raw text
const detectType = (text) => {
  if (text.startsWith("http://") || text.startsWith("https://")) return "link";
  // simple heuristic – you can extend
  return "task";
};

// Default empty data for each type
const defaultData = {
  task: { description: "", dueDate: null },
  note: { content: "" },
  resource: { title: "", url: "" },
  link: { url: "", title: "" },
  mediagrid: { items: [] },
  calendar: { eventTitle: "", date: null },
  map: { location: "" },
};

export function SandboxDrawer({
  open,
  items,
  onAddItem,
  onRemoveItem,
  onClose,
}) {
  const [inputMode, setInputMode] = useState("quick"); // "quick" or "detailed"
  const [selectedType, setSelectedType] = useState("auto");
  const [formData, setFormData] = useState({});
  const [quickText, setQuickText] = useState("");
  const inputRef = useRef();
  const { startDrag, endDrag } = useDrag();

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 220);
  }, [open]);

  // Reset form when type changes
  useEffect(() => {
    if (selectedType !== "auto") {
      setFormData(defaultData[selectedType] || {});
    }
  }, [selectedType]);

  const handleQuickSubmit = () => {
    if (!quickText.trim()) return;
    const type = detectType(quickText);
    let data;
    if (type === "link") {
      data = { url: quickText.trim(), title: quickText.trim() };
    } else {
      // type === "task"
      data = { description: quickText.trim() };
    }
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
    let isValid = false;
    let displayText = "";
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
      text: displayText, // ✅ add this line
      data: { ...formData },
      tags: [],
    });
    setSelectedType("auto");
    setFormData({});
  };


  const handleDragStart = (e, item) => {
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData("sandbox-item", JSON.stringify(item));

    // Safe plain text for drop – use item.text if no data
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

    // Drag image content – same fallback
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

  const handleDragEnd = () => {
    endDrag();
  };

  const renderDetailedForm = () => {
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
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="Title (optional)"
              value={formData.title || ""}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              style={inputStyle}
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
              style={inputStyle}
            />
            <input
              type="date"
              placeholder="Due date"
              value={formData.dueDate || ""}
              onChange={(e) =>
                setFormData({ ...formData, dueDate: e.target.value })
              }
              style={inputStyle}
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
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="URL"
              value={formData.url || ""}
              onChange={(e) =>
                setFormData({ ...formData, url: e.target.value })
              }
              style={inputStyle}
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
            style={{ ...inputStyle, minHeight: 60, resize: "vertical" }}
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

  const inputStyle = {
    width: "100%",
    background: T.raised,
    border: `1px solid ${T.subtle}`,
    borderRadius: 8,
    padding: "8px 10px",
    fontSize: 12,
    color: T.primary,
    outline: "none",
    fontFamily: "inherit",
    marginBottom: 8,
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        width: 340,
        background: T.surface,
        borderLeft: `1px solid ${T.subtle}`,
        zIndex: 50,
        display: "flex",
        flexDirection: "column",
        transform: open ? "translateX(0)" : "translateX(100%)",
        transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
        boxShadow: "-24px 0 10px rgba(0,0,0,0.2)",
        pointerEvents: open ? "auto" : "none",
      }}
    >
      <div
        style={{
          padding: "18px 18px 14px",
          borderBottom: `1px solid ${T.hairline}`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: 11,
                fontWeight: 900,
                fontFamily: "monospace",
                color: T.primary,
                letterSpacing: "0.12em",
              }}
            >
              SANDBOX
            </h2>
            <p
              style={{ margin: "2px 0 0", fontSize: 10.5, color: T.secondary }}
            >
              Sort later · drag to add
            </p>
          </div>
          <button
            onClick={onClose}
            {...focusProps}
            style={{
              background: "none",
              border: "none",
              color: T.muted,
              cursor: "pointer",
              fontSize: 16,
            }}
          >
            ✕
          </button>
        </div>

        {/* Mode toggle */}
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          <button
            onClick={() => setInputMode("quick")}
            style={{
              flex: 1,
              background: inputMode === "quick" ? T.gold20 : "transparent",
              border: `1px solid ${inputMode === "quick" ? T.gold : T.subtle}`,
              borderRadius: 8,
              padding: "5px 0",
              fontSize: 10,
              fontFamily: "monospace",
              cursor: "pointer",
              color: inputMode === "quick" ? T.gold : T.muted,
            }}
          >
            ⚡ Quick dump
          </button>
          <button
            onClick={() => setInputMode("detailed")}
            style={{
              flex: 1,
              background: inputMode === "detailed" ? T.gold20 : "transparent",
              border: `1px solid ${inputMode === "detailed" ? T.gold : T.subtle}`,
              borderRadius: 8,
              padding: "5px 0",
              fontSize: 10,
              fontFamily: "monospace",
              cursor: "pointer",
              color: inputMode === "detailed" ? T.gold : T.muted,
            }}
          >
            ✦ Detailed
          </button>
        </div>

        {inputMode === "quick" ? (
          <div style={{ display: "flex", gap: 8 }}>
            <input
              ref={inputRef}
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleQuickSubmit()}
              placeholder="Paste link or write a note..."
              style={{ flex: 1, ...inputStyle, marginBottom: 0 }}
            />
            <button
              onClick={handleQuickSubmit}
              style={{
                background: T.gold20,
                border: `1px solid ${T.gold}50`,
                borderRadius: 8,
                padding: "0 13px",
                color: T.gold,
                fontSize: 18,
                cursor: "pointer",
              }}
            >
              +
            </button>
          </div>
        ) : (
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              style={{ ...inputStyle, marginBottom: 12, cursor: "pointer" }}
            >
              <option value="auto">Choose type...</option>
              {Object.entries(WIDGET_REGISTRY).map(([type, wt]) => (
                <option key={type} value={type}>
                  {wt.icon} {wt.label}
                </option>
              ))}
            </select>
            {selectedType !== "auto" && renderDetailedForm()}
            <button
              onClick={handleDetailedSubmit}
              disabled={selectedType === "auto"}
              style={{
                width: "100%",
                background: T.gold20,
                border: `1px solid ${T.gold}50`,
                borderRadius: 8,
                padding: "7px 0",
                color: T.gold,
                fontSize: 12,
                fontFamily: "monospace",
                cursor: selectedType === "auto" ? "not-allowed" : "pointer",
                opacity: selectedType === "auto" ? 0.5 : 1,
              }}
            >
              + Add{" "}
              {selectedType !== "auto" && WIDGET_REGISTRY[selectedType]?.label}
            </button>
          </div>
        )}
      </div>

      {/* Items list */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "11px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        {items.length === 0 && (
          <div style={{ textAlign: "center", marginTop: 48, opacity: 0.4 }}>
            <div style={{ fontSize: 30 }}>⧫</div>
            <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>
              No items yet.
              <br />
              Add one above.
            </p>
          </div>
        )}
        {items.map((item) => {
          let displayText = "";
          if (item.data) {
            // New rich item
            if (item.type === "link")
              displayText = item.data.title || item.data.url;
            else if (item.type === "task") displayText = item.data.description;
            else if (item.type === "resource") displayText = item.data.title;
            else if (item.type === "note") displayText = item.data.content;
            else displayText = JSON.stringify(item.data);
          } else {
            // Old sandbox item (only text and type)
            displayText = item.text || "?";
          }
          const wt = WIDGET_REGISTRY[item.type] || {
            icon: "◈",
            color: T.muted,
          };
          return (
            <div
              key={item.id}
              draggable="true"
              onDragStart={(e) => handleDragStart(e, item)}
              onDragEnd={handleDragEnd}
              style={{
                background: T.raised,
                borderRadius: 9,
                border: `1px solid ${T.subtle}`,
                borderLeft: `2.5px solid ${wt?.color || T.muted}`,
                padding: "9px 11px",
                cursor: "grab",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = T.overlay)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = T.raised)
              }
            >
              <div
                style={{ display: "flex", alignItems: "flex-start", gap: 6 }}
              >
                <span style={{ fontSize: 10, color: wt?.color, marginTop: 2 }}>
                  {wt?.icon || "◉"}
                </span>
                <p
                  style={{
                    margin: 0,
                    fontSize: 11.5,
                    color: T.primary,
                    wordBreak: "break-all",
                    flex: 1,
                  }}
                >
                  {displayText}
                </p>
              </div>
              <div
                style={{
                  fontSize: 8.5,
                  color: T.muted,
                  marginTop: 4,
                  fontFamily: "monospace",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>drag to tile</span>
                <button
                  onClick={() => onRemoveItem(item.id)}
                  style={{
                    background: "none",
                    border: "none",
                    color: T.muted,
                    cursor: "pointer",
                    fontSize: 10,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = T.danger)}
                  onMouseLeave={(e) => (e.currentTarget.style.color = T.muted)}
                >
                  ✕
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          padding: "9px 14px",
          borderTop: `1px solid ${T.hairline}`,
          fontSize: 9.5,
          color: T.muted,
          textAlign: "center",
          fontFamily: "monospace",
        }}
      >
        {items.length} item{items.length !== 1 ? "s" : ""} · drag to inject
      </div>
    </div>
  );
}
