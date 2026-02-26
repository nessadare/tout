import { T } from "@constants";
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

  const handleConfirm = () => {
    onConfirm?.();
  };

  return (
    <>
      <div
        onClick={onCancel}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(6,6,8,0.82)",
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
          background: T.surface,
          border: `1px solid ${T.active}`,
          borderRadius: 16,
          zIndex: 401,
          padding: "24px",
          boxShadow: "0 40px 100px rgba(0,0,0,0.95)",
          animation: "cmdIn 0.18s cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        <h2
          style={{
            margin: "0 0 12px",
            fontSize: 16,
            fontWeight: 900,
            fontFamily: "'Syne',sans-serif",
            color: T.primary,
          }}
        >
          {title}
        </h2>
        <p
          style={{
            margin: "0 0 20px",
            fontSize: 13,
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
              padding: "10px 16px",
              background: "none",
              border: `1px solid ${T.subtle}`,
              borderRadius: 9,
              color: T.secondary,
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: 13,
              outline: "none",
              transition: "border-color 0.15s, background 0.15s",
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            {...focusProps}
            style={{
              padding: "10px 16px",
              background: danger ? T.danger : T.gold,
              border: "none",
              borderRadius: 9,
              color: T.void,
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: 13,
              fontWeight: 700,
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
