"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

export function NextMonthButton({ projectId }: { projectId: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setMsg(null);
    const res = await fetch("/api/payments/next-month", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error);
    } else {
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={generate}
        disabled={loading}
        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-all disabled:opacity-40"
        style={{ background: "var(--s2)", border: "1px solid var(--b1)", color: "var(--t2)" }}
      >
        <Plus size={12} />
        {loading ? "Generando…" : "Siguiente mes"}
      </button>
      {msg && <span className="text-xs" style={{ color: "var(--red)" }}>{msg}</span>}
    </div>
  );
}
