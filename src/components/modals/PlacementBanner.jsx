// src/components/modals/PlacementBanner.jsx
import { motion, AnimatePresence } from "framer-motion";
import { T, FONTS } from "@constants";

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
              borderRadius: 40,
              padding: "6px 18px",
              backdropFilter: "blur(12px)",
              boxShadow: `0 4px 24px ${T.gold}30`,
            }}
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              style={{ fontSize: 10, color: T.gold }}
            >
              ✦
            </motion.span>
            <span
              style={{
                fontSize: 10.5,
                color: T.gold,
                fontFamily: FONTS.sans,
                fontWeight: 600,
                letterSpacing: "normal",
              }}
            >
              Drop onto a tile to place
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
