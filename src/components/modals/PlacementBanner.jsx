import { motion, AnimatePresence } from "framer-motion";
import { T } from "@constants";

export function PlacementBanner({ isDragging, dragType }) {
  return (
    <AnimatePresence>
      {isDragging && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 90,
            display: "flex",
            justifyContent: "center",
            paddingTop: 14,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: T.gold20,
              border: `1px solid ${T.gold}50`,
              borderRadius: 20,
              padding: "6px 18px",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              boxShadow: `0 4px 24px ${T.gold}30`,
            }}
          >
            <motion.span
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              style={{
                fontSize: 10,
                color: T.gold,
              }}
            >
              ✦
            </motion.span>
            <span
              style={{
                fontSize: 10.5,
                color: T.gold,
                fontFamily: "monospace",
                fontWeight: 800,
                letterSpacing: "0.07em",
              }}
            >
              PLACEMENT MODE
            </span>
            <span style={{ fontSize: 9.5, color: T.secondary }}>
              {dragType === "widget"
                ? "Drop widget onto a tile"
                : "Drag to any tile to inject"}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
