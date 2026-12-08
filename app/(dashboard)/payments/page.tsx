import { getPayments, getProjects } from "@/lib/data";
import { PaymentRow } from "@/components/PaymentRow";
import { NextMonthButton } from "@/components/NextMonthButton";
import { FileText, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export const instant = false;

export default async function PaymentsPage() {
  const [payments, projects] = await Promise.all([getPayments(), getProjects()]);

  const totalPending = payments.filter(p => p.status === "pending").reduce((s, p) => s + p.amount, 0);
  const totalPaid = payments.filter(p => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const total = totalPending + totalPaid;
  const paidPct = total === 0 ? 0 : Math.round((totalPaid / total) * 100);

  const byProject = payments.reduce<Record<string, typeof payments>>((acc, p) => {
    if (!acc[p.project_name]) acc[p.project_name] = [];
    acc[p.project_name].push(p);
    return acc;
  }, {});

  return (
    <div className="p-8 max-w-3xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: "var(--t1)" }}>Cobros</h1>
        <p className="text-sm mt-1" style={{ color: "var(--t2)" }}>Cuotas, pagos únicos y mantenimientos</p>
      </div>

      {/* Summary card */}
      <div
        className="rounded-xl p-6"
        style={{ background: "var(--s1)", border: "1px solid var(--b0)", boxShadow: "var(--shadow-sm)" }}
      >
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-xs font-medium mb-1" style={{ color: "var(--t2)" }}>Total del portafolio</p>
            <p className="num text-3xl font-bold tracking-tight" style={{ color: "var(--t1)" }}>S/ {total}</p>
          </div>
          <div className="text-right space-y-2">
            <p className="num text-sm font-semibold" style={{ color: "var(--amber)" }}>
              <span className="text-xs font-normal mr-1" style={{ color: "var(--t3)" }}>pendiente</span>
              S/ {totalPending}
            </p>
            <p className="num text-sm font-semibold" style={{ color: "var(--green)" }}>
              <span className="text-xs font-normal mr-1" style={{ color: "var(--t3)" }}>cobrado</span>
              S/ {totalPaid}
            </p>
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--b0)" }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${paidPct}%`, background: "var(--green)" }}
            />
          </div>
          <p className="text-xs" style={{ color: "var(--t3)" }}>
            {paidPct}% cobrado · {payments.filter(p => p.status === "paid").length} de {payments.length} pagos completados
          </p>
        </div>
      </div>

      {/* Grouped by project */}
      {Object.entries(byProject).map(([name, projectPayments]) => {
        const proj = projects.find(p => p.name === name);
        const pPending = projectPayments.filter(p => p.status === "pending").reduce((s, p) => s + p.amount, 0);
        const allPaid = projectPayments.every(p => p.status === "paid");
        const hasMaintenance = projectPayments.some(p => p.type === "maintenance");

        return (
          <div key={name}>
            {/* Section header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {allPaid && <CheckCircle2 size={14} style={{ color: "var(--green)" }} />}
                <h2 className="text-sm font-semibold" style={{ color: "var(--t1)" }}>{name}</h2>
                <span className="num text-xs font-medium" style={{ color: pPending > 0 ? "var(--amber)" : "var(--green)" }}>
                  {pPending > 0 ? `· S/ ${pPending} pendiente` : "· Al día"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {hasMaintenance && proj && (
                  <NextMonthButton projectId={proj.id} />
                )}
                {proj && (
                  <Link
                    href={`/calendar/${proj.id}`}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                    style={{ background: "var(--violet-bg)", color: "var(--violet)", border: "1px solid transparent" }}
                  >
                    <FileText size={12} />
                    Exportar
                  </Link>
                )}
              </div>
            </div>

            {/* Payment rows */}
            <div className="space-y-2">
              {projectPayments.map(p => (
                <PaymentRow key={p.id} payment={p} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
