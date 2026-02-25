import { TaskWidget } from "./TaskWidget";
import { ResourceWidget } from "./ResourceWidget";
import { NoteWidget } from "./NoteWidget";
import { MediaGridWidget } from "./MediaGridWidget";
import { CalendarWidget } from "./CalendarWidget";
import { T } from "@constants";

export function WidgetRenderer({ widget, onUpdate }) {
  switch (widget.type) {
    case "task":
      return <TaskWidget widget={widget} onUpdate={onUpdate} />;
    case "resource":
      return <ResourceWidget widget={widget} onUpdate={onUpdate} />;
    case "note":
      return <NoteWidget widget={widget} onUpdate={onUpdate} />;
    case "mediagrid":
      return <MediaGridWidget widget={widget} />;
    case "calendar":
      return <CalendarWidget />;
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
