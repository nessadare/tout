// src/components/modals/ConfirmModal.jsx
import { T, FONTS } from "@constants";
import { focusProps } from "@utils/helpers";

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  danger = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <>
      <div
        onClick={onCancel}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(10,10,10,0.85)",
          zIndex: 400,
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
        }}
      />
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
          width: 360,
          maxWidth: "90vw",
          background: T.raised,
          border: `1px solid ${T.hairline}`,
          borderRadius: 20,
          zIndex: 401,
          padding: "24px",
          boxShadow: "0 40px 100px rgba(0,0,0,0.6)",
        }}
      >
        <h2
          style={{
            margin: "0 0 12px",
            fontSize: 18,
            fontWeight: 600,
            fontFamily: FONTS.serif,
            color: T.primary,
          }}
        >
          {title}
        </h2>
        <p
          style={{
            margin: "0 0 20px",
            fontSize: 13,
            fontFamily: FONTS.sans,
            color: T.secondary,
            lineHeight: 1.45,
          }}
        >
          {message}
        </p>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button
            onClick={onCancel}
            {...focusProps}
            style={{
              padding: "8px 16px",
              background: "none",
              border: `1px solid ${T.hairline}`,
              borderRadius: 40,
              color: T.secondary,
              cursor: "pointer",
              fontFamily: FONTS.sans,
              fontSize: 12,
              outline: "none",
              transition: "all 0.15s",
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            {...focusProps}
            style={{
              padding: "8px 16px",
              background: danger ? T.danger : T.gold,
              border: "none",
              borderRadius: 40,
              color: T.void,
              cursor: "pointer",
              fontFamily: FONTS.sans,
              fontSize: 12,
              fontWeight: 600,
              outline: "none",
              transition: "opacity 0.15s",
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </>
  );
}
