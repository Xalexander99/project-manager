import { getProjects, getPayments } from "@/lib/data";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { IssuedDate } from "@/components/IssuedDate";

export const instant = false;

const MONTH_ES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const MONTH_SHORT = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

function formatDate(d: string) {
  const dt = new Date(d + "T00:00:00");
  return `${dt.getDate()} de ${MONTH_ES[dt.getMonth()]} ${dt.getFullYear()}`;
}

function formatShortDate(d: string) {
  const dt = new Date(d + "T00:00:00");
  return { month: MONTH_SHORT[dt.getMonth()], year: dt.getFullYear(), day: dt.getDate() };
}

const typeLabel: Record<string, string> = {
  installment: "Cuota de desarrollo",
  "one-time": "Pago único",
  maintenance: "Mantenimiento mensual",
};

export default async function CalendarPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const [projects, allPaymentsRaw] = await Promise.all([getProjects(), getPayments()]);
  const project = projects.find(p => p.id === Number(projectId));
  if (!project) notFound();

  const allPayments = allPaymentsRaw.filter(p => p.project_id === Number(projectId));
  const pending = allPayments.filter(p => p.status !== "paid");
  const paid = allPayments.filter(p => p.status === "paid");

  const totalAmount = allPayments.reduce((s, p) => s + p.amount, 0);
  const paidAmount = paid.reduce((s, p) => s + p.amount, 0);
  const pendingAmount = totalAmount - paidAmount;
  const paidPct = totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0;

  const accent = project.color;

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          /* Hide sidebar and reset layout margins */
          nav, aside, [class*="sidebar"], [class*="Sidebar"] { display: none !important; }
          main { margin: 0 !important; padding: 0 !important; min-height: 0 !important; }
          html, body {
            background: #0C0C0E !important;
            margin: 0 !important;
            padding: 0 !important;
            min-height: 0 !important;
            height: auto !important;
          }
          .doc-outer { margin: 0 !important; padding: 0 !important; display: block !important; }
          .doc {
            box-shadow: none !important;
            border-radius: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
            border: none !important;
            min-height: 100vh !important;
          }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
        @page { margin: 0; size: auto; }
        html { background: #07070A; min-height: 100%; }
        body { background: #07070A; margin: 0; font-family: -apple-system, 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif; -webkit-font-smoothing: antialiased; }
      `}</style>

      {/* Toolbar */}
      <div className="no-print" style={{
        background: "rgba(12,12,14,0.9)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid #1A1A1E",
        padding: "12px 28px", display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 10
      }}>
        <a href="/payments" style={{
          color: "#6B6B72", fontSize: "13px", textDecoration: "none",
          display: "flex", alignItems: "center", gap: "8px", transition: "color 0.15s"
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Cobros
        </a>
        <PrintButton />
      </div>

      {/* Document */}
      <div className="doc-outer" style={{ padding: "0 16px" }}>
      <div className="doc" style={{
        maxWidth: "620px", margin: "48px auto 80px",
        background: "#0C0C0E",
        borderRadius: "20px", overflow: "hidden",
        border: "1px solid #1E1E22",
        boxShadow: "0 24px 80px rgba(0,0,0,0.6), 0 4px 16px rgba(0,0,0,0.4)"
      }}>

        {/* Top accent line */}
        <div style={{ height: "3px", background: `linear-gradient(90deg, ${accent}, ${accent}40, transparent)` }} />

        <div style={{ padding: "44px 48px 48px" }}>

          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "48px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{
                width: "10px", height: "10px", borderRadius: "50%",
                background: accent, flexShrink: 0,
                boxShadow: `0 0 12px ${accent}60`
              }} />
              <span style={{ fontSize: "15px", fontWeight: "600", color: "#E8E8EC", letterSpacing: "-0.01em" }}>
                {project.name}
              </span>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ fontSize: "12px", color: "#44444A", margin: 0 }}>Emitido el</p>
              <p style={{ fontSize: "12px", color: "#6B6B72", margin: "2px 0 0", fontWeight: "500" }}><IssuedDate /></p>
            </div>
          </div>

          {/* Hero — pending total */}
          <div style={{ marginBottom: "40px" }}>
            <p style={{ fontSize: "13px", color: "#6B6B72", margin: "0 0 10px", fontWeight: "500" }}>
              {pendingAmount > 0 ? "Monto pendiente" : "Totalmente cobrado"}
            </p>
            <p style={{
              fontSize: "52px", fontWeight: "800", color: pendingAmount > 0 ? accent : "#22C55E",
              margin: "0 0 6px", letterSpacing: "-0.04em", lineHeight: 1,
              fontVariantNumeric: "tabular-nums"
            }}>
              S/ {pendingAmount}
            </p>
            <p style={{ fontSize: "13px", color: "#44444A", margin: 0 }}>
              de <span style={{ color: "#6B6B72" }}>S/ {totalAmount}</span> total
              {paidAmount > 0 && <> · <span style={{ color: "#22C55E" }}>S/ {paidAmount} cobrado</span></>}
            </p>
          </div>

          {/* Progress bar */}
          <div style={{ marginBottom: "48px" }}>
            <div style={{ height: "5px", background: "#1A1A1E", borderRadius: "100px", overflow: "hidden" }}>
              {paidPct > 0 && (
                <div style={{
                  height: "100%", borderRadius: "100px",
                  width: `${paidPct}%`,
                  background: `linear-gradient(90deg, #22C55E, #16A34A)`
                }} />
              )}
            </div>
            {paidPct > 0 && (
              <p style={{ fontSize: "11px", color: "#44444A", margin: "6px 0 0", textAlign: "right" }}>
                {paidPct}% completado
              </p>
            )}
          </div>

          {/* Divider with label */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
            <span style={{ fontSize: "12px", color: "#44444A", fontWeight: "600", whiteSpace: "nowrap" }}>
              Detalle de pagos
            </span>
            <div style={{ flex: 1, height: "1px", background: "#1A1A1E" }} />
          </div>

          {/* Payment rows */}
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {allPayments.map((p) => {
              const { month, year, day } = formatShortDate(p.due_date);
              const isPaid = p.status === "paid";
              return (
                <div key={p.id} style={{
                  display: "grid",
                  gridTemplateColumns: "56px 1fr auto auto",
                  gap: "0 20px",
                  alignItems: "center",
                  padding: "14px 16px",
                  borderRadius: "10px",
                  background: isPaid ? "transparent" : "#0F0F12",
                  border: isPaid ? "1px solid transparent" : "1px solid #1A1A1E",
                  opacity: isPaid ? 0.45 : 1,
                  transition: "opacity 0.15s"
                }}>
                  {/* Date column */}
                  <div style={{ textAlign: "center" }}>
                    <p style={{ fontSize: "11px", color: isPaid ? "#44444A" : accent, margin: 0, fontWeight: "700", letterSpacing: "0.06em" }}>
                      {month.toUpperCase()}
                    </p>
                    <p style={{ fontSize: "20px", color: isPaid ? "#44444A" : "#C8C8CE", margin: 0, fontWeight: "700", lineHeight: 1.1, letterSpacing: "-0.02em" }}>
                      {day}
                    </p>
                    <p style={{ fontSize: "10px", color: "#44444A", margin: 0 }}>{year}</p>
                  </div>

                  {/* Description */}
                  <div>
                    <p style={{ fontSize: "14px", fontWeight: "600", color: isPaid ? "#6B6B72" : "#DDDDE2", margin: 0, letterSpacing: "-0.01em" }}>
                      {p.label}
                    </p>
                    <p style={{ fontSize: "12px", color: "#44444A", margin: "2px 0 0" }}>
                      {typeLabel[p.type]}
                    </p>
                  </div>

                  {/* Amount */}
                  <p style={{
                    fontSize: "16px", fontWeight: "700",
                    color: isPaid ? "#44444A" : "#E8E8EC",
                    fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em",
                    margin: 0
                  }}>
                    S/ {p.amount}
                  </p>

                  {/* Status */}
                  <div>
                    {isPaid ? (
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: "4px",
                        fontSize: "11px", fontWeight: "600", padding: "3px 10px", borderRadius: "20px",
                        background: "transparent", color: "#22C55E",
                        border: "1px solid #1A3A26"
                      }}>
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5L4 7L8 3" stroke="#22C55E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        Cobrado
                      </span>
                    ) : (
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: "5px",
                        fontSize: "11px", fontWeight: "600", padding: "3px 10px", borderRadius: "20px",
                        background: `${accent}15`, color: accent,
                        border: `1px solid ${accent}30`
                      }}>
                        Pendiente
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom total */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginTop: "24px", paddingTop: "20px",
            borderTop: "1px solid #1A1A1E"
          }}>
            <span style={{ fontSize: "13px", color: "#6B6B72", fontWeight: "500" }}>Total del proyecto</span>
            <span style={{
              fontSize: "18px", fontWeight: "800", color: "#E8E8EC",
              fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em"
            }}>
              S/ {totalAmount}
            </span>
          </div>

        </div>
      </div>
      </div>
    </>
  );
}
