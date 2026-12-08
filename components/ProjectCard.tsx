import type { Project, Payment } from "@/lib/data";
import { getTotalByProject } from "@/lib/data";
import { StatusDot } from "./StatusDot";
import { ExternalLink, BarChart3 } from "lucide-react";

function PaymentSegments({ payments }: { payments: Payment[] }) {
  const total = payments.length;
  if (total === 0) return null;
  const paid = payments.filter((p) => p.status === "paid").length;
  const pct = Math.round((paid / total) * 100);

  return (
    <div className="space-y-2">
      <div className="flex gap-1">
        {payments.map((p) => (
          <div
            key={p.id}
            className="flex-1 h-1 rounded-full transition-all duration-500"
            style={{
              background: p.status === "paid"
                ? "var(--green)"
                : "var(--b1)",
            }}
            title={`${p.label} · S/ ${p.amount}`}
          />
        ))}
      </div>
      <p className="text-xs" style={{ color: "var(--t3)" }}>
        {paid}/{total} cuotas cobradas
      </p>
    </div>
  );
}

export function ProjectCard({ project, payments }: { project: Project; payments: Payment[] }) {
  const { total, paid, pending } = getTotalByProject(project.id, payments);
  const projectPayments = payments.filter((p) => p.project_id === project.id);

  return (
    <div
      className="card-hover rounded-xl overflow-hidden flex flex-col"
      style={{
        background: "var(--s1)",
        border: "1px solid var(--b0)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      {/* Top color stripe */}
      <div style={{ height: "2px", background: `linear-gradient(90deg, ${project.color}, ${project.color}88)` }} />

      <div className="p-4 flex flex-col gap-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${project.color}, ${project.color}99)` }}
            >
              {project.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-sm font-semibold leading-tight" style={{ color: "var(--t1)" }}>
                {project.name}
              </h3>
              <p className="text-xs mt-0.5" style={{ color: "var(--t3)" }}>{project.platform}</p>
            </div>
          </div>
          <StatusDot url={project.url} />
        </div>

        {/* Money display */}
        <div
          className="rounded-lg p-3 md:p-4"
          style={{ background: pending > 0 ? "var(--amber-bg)" : "var(--green-bg)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs mb-1" style={{ color: "var(--t3)" }}>Por cobrar</p>
              <p
                className="num text-2xl md:text-3xl font-bold leading-none"
                style={{ color: pending > 0 ? "var(--amber)" : "var(--green)" }}
              >
                S/ {pending}
              </p>
            </div>
            {paid > 0 && (
              <div className="text-right flex-shrink-0 border-l pl-3" style={{ borderColor: "var(--b1)" }}>
                <p className="text-xs mb-1" style={{ color: "var(--t3)" }}>Cobrado</p>
                <p className="num text-base font-semibold" style={{ color: "var(--green)" }}>S/ {paid}</p>
              </div>
            )}
          </div>
        </div>

        {/* Payment progress */}
        <PaymentSegments payments={projectPayments} />

        {/* Actions */}
        <div className="flex gap-2">
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg font-medium transition-opacity hover:opacity-80"
            style={{ background: "var(--violet)", color: "#fff" }}
          >
            <ExternalLink size={11} />
            Ver sitio
          </a>
          <a
            href={project.dashboard_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg font-medium transition-colors hover:opacity-80"
            style={{ background: "var(--s2)", border: "1px solid var(--b1)", color: "var(--t2)" }}
          >
            <BarChart3 size={11} />
            Cloudflare
          </a>
        </div>
      </div>
    </div>
  );
}
