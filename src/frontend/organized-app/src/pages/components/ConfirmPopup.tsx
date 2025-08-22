import type { ReactNode } from "react";

interface ConfirmPopupProps {
  open: boolean;
  title?: string;
  message: string | ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmPopup({
  open,
  title = "Potvrda",
  message,
  onConfirm,
  onCancel,
}: ConfirmPopupProps) {
  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: "#faf4ea",
          borderRadius: "16px",
          padding: "24px",
          width: "400px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.2)",
          textAlign: "center",
          border: "2px dashed #c48b2c",
        }}
      >
        <h2 style={{ marginBottom: "12px", color: "#5c3d0a" }}>{title}</h2>
        <p style={{ marginBottom: "20px", color: "#333", lineHeight: "1.4" }}>
          {message}
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <button
            onClick={onCancel}
            style={{
              flex: 1,
              padding: "10px 0",
              borderRadius: "8px",
              border: "2px solid #c48b2c",
              background: "transparent",
              color: "#5c3d0a",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Otkaži
          </button>
          <button
            onClick={onConfirm}
            style={{
              flex: 1,
              padding: "10px 0",
              borderRadius: "8px",
              border: "none",
              background: "#c48b2c",
              color: "#fff",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Potvrdi
          </button>
        </div>
      </div>
    </div>
  );
}
