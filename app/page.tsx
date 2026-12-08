import { getProjects, getPayments } from "@/lib/data";
import { ProjectCard } from "@/components/ProjectCard";
import { TrendingUp, Clock, Layers } from "lucide-react";

export const instant = false;

function StatCard({
  label, value, sub, icon: Icon, color
}: {
  label: string; value: string; sub?: string;
  icon: React.ElementType; color: string;
}) {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4"
      style={{ background: "var(--s1)", border: "1px solid var(--b0)", boxShadow: "var(--shadow-sm)" }}
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium" style={{ color: "var(--t2)" }}>{label}</p>
        <span
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: color + "18", color }}
        >
          <Icon size={14} strokeWidth={2} />
        </span>
      </div>
      <div>
        <p className="num text-2xl font-bold tracking-tight" style={{ color: "var(--t1)" }}>{value}</p>
        {sub && <p className="text-xs mt-1" style={{ color: "var(--t3)" }}>{sub}</p>}
      </div>
    </div>
  );
}

export default async function Dashboard() {
  const [projects, payments] = await Promise.all([getProjects(), getPayments()]);

  const totalPending = payments.filter(p => p.status === "pending").reduce((s, p) => s + p.amount, 0);
  const totalPaid = payments.filter(p => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const nextDue = payments.filter(p => p.status === "pending").sort((a, b) => a.due_date.localeCompare(b.due_date))[0];

  return (
    <div className="p-8 max-w-3xl space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: "var(--t1)" }}>
          Dashboard
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--t2)" }}>
          Resumen de tus proyectos y cobros pendientes
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="Por cobrar"
          value={`S/ ${totalPending}`}
          sub={`${payments.filter(p => p.status === "pending").length} pagos pendientes`}
          icon={TrendingUp}
          color="var(--amber)"
        />
        <StatCard
          label="Cobrado"
          value={`S/ ${totalPaid}`}
          sub={totalPaid === 0 ? "Sin cobros registrados" : "Recibido hasta ahora"}
          icon={TrendingUp}
          color="var(--green)"
        />
        <StatCard
          label="Proyectos activos"
          value={`${projects.length}`}
          sub={nextDue ? `Próx. cobro: ${nextDue.due_date}` : "Al día"}
          icon={Layers}
          color="var(--violet)"
        />
      </div>

      {/* Projects */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium" style={{ color: "var(--t2)" }}>Proyectos activos</h2>
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ background: "var(--violet-bg)", color: "var(--violet)" }}
          >
            {projects.length} en Cloudflare
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {projects.map(p => (
            <ProjectCard key={p.id} project={p} payments={payments} />
          ))}
        </div>
      </div>
    </div>
  );
}
