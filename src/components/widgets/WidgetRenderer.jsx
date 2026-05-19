// src/components/widgets/WidgetRenderer.jsx
import { TaskWidget } from "./TaskWidget";
import { ResourceWidget } from "./ResourceWidget";
import { NoteWidget } from "./NoteWidget";
import { MediaGridWidget } from "./MediaGridWidget";
import { CalendarWidget } from "./CalendarWidget";
import { T } from "@constants";

export function WidgetRenderer({ widget, onUpdate, readOnly = false }) {
  switch (widget.type) {
    case "task":
      return (
        <TaskWidget widget={widget} onUpdate={onUpdate} readOnly={readOnly} />
      );
    case "resource":
      return (
        <ResourceWidget
          widget={widget}
          onUpdate={onUpdate}
          readOnly={readOnly}
        />
      );
    case "note":
      return (
        <NoteWidget widget={widget} onUpdate={onUpdate} readOnly={readOnly} />
      );
    case "mediagrid":
      return (
        <MediaGridWidget
          widget={widget}
          onUpdate={onUpdate}
          readOnly={readOnly}
        />
      );
    case "calendar":
      return (
        <CalendarWidget
          widget={widget}
          onUpdate={onUpdate}
          readOnly={readOnly}
        />
      );
    default:
      return (
        <div
          style={{
            textAlign: "center",
            padding: 16,
            color: T.muted,
            fontSize: 12,
          }}
        >
          <div style={{ fontSize: 24, marginBottom: 6, opacity: 0.3 }}>⬡</div>
          Drop content to populate
        </div>
      );
  }
}
