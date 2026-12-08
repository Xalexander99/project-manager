"use client";
import { useEffect, useState } from "react";
import type { ProjectStatus } from "@/lib/data";

export function StatusDot({ url }: { url: string }) {
  const [status, setStatus] = useState<ProjectStatus>("unknown");

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch(`/api/status?url=${encodeURIComponent(url)}`);
        const data = await res.json();
        setStatus(data.status);
      } catch {
        setStatus("offline");
      }
    };
    check();
    const iv = setInterval(check, 60_000);
    return () => clearInterval(iv);
  }, [url]);

  const cfg = {
    online:  { color: "var(--green)",  label: "Operativo" },
    offline: { color: "var(--red)",    label: "Sin conexión" },
    unknown: { color: "var(--t3)",     label: "Verificando…" },
  }[status];

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: cfg.color }}>
      <span className="relative flex">
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: cfg.color }}
        />
        {status === "online" && (
          <span
            className="absolute inset-0 rounded-full animate-ping"
            style={{ background: cfg.color, opacity: 0.4 }}
          />
        )}
      </span>
      {cfg.label}
    </span>
  );
}
