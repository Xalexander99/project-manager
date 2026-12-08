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
      className="rounded-xl p-4 flex flex-col gap-3 flex-shrink-0 snap-start w-[48vw] min-w-[150px] md:w-auto md:min-w-0"
      style={{ background: "var(--s1)", border: "1px solid var(--b0)", boxShadow: "var(--shadow-sm)" }}
    >
      <div className="flex items-center justify-between gap-1">
        <p className="text-xs font-medium leading-tight" style={{ color: "var(--t2)" }}>{label}</p>
        <span
          className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
          style={{ background: color + "18", color }}
        >
          <Icon size={12} strokeWidth={2} />
        </span>
      </div>
      <div>
        <p className="num text-xl font-bold tracking-tight leading-none" style={{ color: "var(--t1)" }}>{value}</p>
        {sub && <p className="text-xs mt-1 leading-tight" style={{ color: "var(--t3)" }}>{sub}</p>}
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
    <div className="px-4 py-5 md:p-8 max-w-3xl space-y-6 md:space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-lg md:text-xl font-semibold tracking-tight" style={{ color: "var(--t1)" }}>
          Dashboard
        </h1>
        <p className="text-sm mt-0.5" style={{ color: "var(--t2)" }}>
          Proyectos y cobros pendientes
        </p>
      </div>

      {/* Stat cards — horizontal scroll on mobile, grid on md+ */}
      <div className="flex gap-3 overflow-x-auto pb-1 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:pb-0 snap-x snap-mandatory">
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
          sub={totalPaid === 0 ? "Sin cobros" : "Recibido"}
          icon={TrendingUp}
          color="var(--green)"
        />
        <StatCard
          label="Proyectos"
          value={`${projects.length}`}
          sub={nextDue ? `Próx: ${nextDue.due_date.slice(5)}` : "Al día"}
          icon={Layers}
          color="var(--violet)"
        />
      </div>

      {/* Projects */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium" style={{ color: "var(--t2)" }}>Proyectos activos</h2>
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ background: "var(--violet-bg)", color: "var(--violet)" }}
          >
            {projects.length} activos
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map(p => (
            <ProjectCard key={p.id} project={p} payments={payments} />
          ))}
        </div>
      </div>
    </div>
  );
}
