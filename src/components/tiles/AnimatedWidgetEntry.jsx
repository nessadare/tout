import { useState, useEffect } from "react";
import { WidgetRenderer } from "@components/widgets/WidgetRenderer";

export function AnimatedWidgetEntry({ widget, onUpdate, isNew }) {
  const [visible, setVisible] = useState(!isNew);

  useEffect(() => {
    if (isNew) {
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [isNew]);

  return (
    <div
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? "translateY(0) scaleY(1)"
          : "translateY(6px) scaleY(0.97)",
        transition: visible
          ? "opacity 0.28s cubic-bezier(0.34,1.56,0.64,1), transform 0.28s cubic-bezier(0.34,1.56,0.64,1)"
          : "none",
        willChange: "opacity, transform",
        transformOrigin: "top center",
      }}
    >
      <WidgetRenderer widget={widget} onUpdate={onUpdate} />
    </div>
  );
}
