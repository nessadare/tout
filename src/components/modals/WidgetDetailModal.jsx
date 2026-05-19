// src/components/modals/WidgetDetailModal.jsx
import { motion, AnimatePresence } from "framer-motion";
import { T, FONTS, WIDGET_REGISTRY } from "@constants";
import { focusProps } from "@utils/helpers";
import { EditableWidgetTitle } from "@components/ui/EditableWidgetTitle";
import { TaskWidget } from "@components/widgets/TaskWidget";
import { NoteWidget } from "@components/widgets/NoteWidget";
import { ResourceWidget } from "@components/widgets/ResourceWidget";
import { MediaGridWidget } from "@components/widgets/MediaGridWidget";
import { CalendarWidget } from "@components/widgets/CalendarWidget";

// Simple placeholder for unimplemented types (map, etc.)
const PlaceholderWidget = ({ widget }) => (
  <div
    style={{
      textAlign: "center",
      padding: 24,
      color: T.muted,
      fontSize: 12,
      background: T.surface,
      borderRadius: 12,
    }}
  >
    <div style={{ fontSize: 24, marginBottom: 8, opacity: 0.3 }}>⬡</div>
    Content editing coming soon
  </div>
);

export function WidgetDetailModal({ widget, onClose, onUpdateWidget }) {
  const wt = WIDGET_REGISTRY[widget.type] || {};

  const renderEditableWidget = () => {
    switch (widget.type) {
      case "task":
        return <TaskWidget widget={widget} onUpdate={onUpdateWidget} />;
      case "note":
        return <NoteWidget widget={widget} onUpdate={onUpdateWidget} />;
      case "resource":
        return <ResourceWidget widget={widget} onUpdate={onUpdateWidget} />;
      case "mediagrid":
        return <MediaGridWidget widget={widget} />;
      case "calendar":
        return <CalendarWidget />;
      default:
        return <PlaceholderWidget widget={widget} />;
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 500,
          background: "rgba(10,10,10,0.85)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => e.stopPropagation()}
          style={{
            width: 560,
            maxWidth: "90vw",
            maxHeight: "85vh",
            background: T.raised,
            border: `1px solid ${T.hairline}`,
            borderRadius: 20,
            boxShadow: "0 40px 100px rgba(0,0,0,0.6)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Header — matches unexpanded tile header style */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 20px 12px",
              borderBottom: `1px solid ${T.hairline}`,
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  fontSize: 20,
                  color: wt.color,
                  background: `${wt.color}10`,
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: `1px solid ${wt.color}20`,
                }}
              >
                {wt.icon}
              </span>
              <EditableWidgetTitle
                widget={widget}
                color={wt.color}
                onUpdateTitle={(newTitle) =>
                  onUpdateWidget(widget.id, { ...widget, title: newTitle })
                }
                inputStyle={{
                  fontSize: 18,
                  fontWeight: 600,
                  fontFamily: FONTS.serif,
                  color: T.primary,
                  background: "transparent",
                  border: `1px solid transparent`,
                  padding: "4px 0",
                  outline: "none",
                }}
              />
            </div>
            <button
              onClick={onClose}
              {...focusProps}
              style={{
                background: T.surface,
                border: `1px solid ${T.hairline}`,
                borderRadius: 40,
                width: 34,
                height: 34,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: T.muted,
                fontSize: 14,
                transition: "all 0.15s",
                outline: "none",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = T.overlay;
                e.currentTarget.style.color = T.primary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = T.surface;
                e.currentTarget.style.color = T.muted;
              }}
            >
              ✕
            </button>
          </div>

          {/* Content — same widget component as in the unexpanded tile */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "20px 24px 24px",
            }}
          >
            {renderEditableWidget()}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
