import { useState, useEffect } from "react";
import { WidgetRenderer } from "@components/widgets/WidgetRenderer";

export function AnimatedWidgetEntry({ widget, onUpdate, isNew, readOnly }) {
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
          ? "translateY(0) scale(1)"
          : "translateY(8px) scale(0.97)",
        transition: visible
          ? "opacity 0.15s cubic-bezier(0.4,0,0.2,1), transform 0.15s cubic-bezier(0.4,0,0.2,1)"
          : "none",

        willChange: "opacity, transform",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transformOrigin: "top",
      }}
    >
      <WidgetRenderer widget={widget} onUpdate={onUpdate} readOnly={readOnly} />
    </div>
  );
}
