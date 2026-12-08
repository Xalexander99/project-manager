"use client";
import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      style={{
        display: "flex", alignItems: "center", gap: "7px",
        fontSize: "13px", fontWeight: "600", padding: "7px 16px",
        borderRadius: "8px", background: "#1A1A1E", color: "#C8C8CE",
        border: "1px solid #2A2A30", cursor: "pointer", letterSpacing: "-0.01em"
      }}
    >
      <Printer size={14} />
      Exportar PDF
    </button>
  );
}
