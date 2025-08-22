import type { ReactNode } from "react";

interface LoadingWrapperProps {
  loading: boolean;
  children: ReactNode;
}

export default function LoadingWrapper({
  loading,
  children,
}: LoadingWrapperProps) {
  return (
    <div style={{ position: "relative" }}>
      {loading && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#faf4ea",
            opacity: 0.9,
            borderRadius: "12px",
            zIndex: 10,
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              border: "4px solid #ccc",
              borderTop: "4px solid #007bff",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }}
          />
          <style>
            {`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}
          </style>
        </div>
      )}
      <div style={loading ? { opacity: 0.5, pointerEvents: "none" } : {}}>
        {children}
      </div>
    </div>
  );
}
