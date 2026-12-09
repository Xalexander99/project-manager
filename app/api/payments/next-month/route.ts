import { NextRequest, NextResponse } from "next/server";
import { getPayments, getProjects, addPayment } from "@/lib/data";

function addOneMonth(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const nextMonth = m === 12 ? 1 : m + 1;
  const nextYear = m === 12 ? y + 1 : y;
  const lastDay = new Date(nextYear, nextMonth, 0).getDate();
  const day = Math.min(d, lastDay);
  return `${nextYear}-${String(nextMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const MONTH_ES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

export async function POST(req: NextRequest) {
  const { projectId } = await req.json();
  const payments = await getPayments();
  const projects = await getProjects();

  const project = projects.find(p => p.id === Number(projectId));
  if (!project) return NextResponse.json({ error: "Proyecto no encontrado" }, { status: 404 });

  const maintenances = payments
    .filter(p => p.project_id === Number(projectId) && p.type === "maintenance")
    .sort((a, b) => b.due_date.localeCompare(a.due_date));

  if (maintenances.length === 0) {
    return NextResponse.json({ error: "No hay mantenimientos previos" }, { status: 400 });
  }

  const lastDate = maintenances[0].due_date;
  const nextDate = addOneMonth(lastDate);

  const alreadyExists = payments.some(
    p => p.project_id === Number(projectId) && p.type === "maintenance" && p.due_date === nextDate
  );
  if (alreadyExists) {
    return NextResponse.json({ error: "El mes siguiente ya existe" }, { status: 409 });
  }

  const nextDateObj = new Date(nextDate + "T00:00:00");
  const monthLabel = MONTH_ES[nextDateObj.getMonth()];
  const amount = maintenances[0].amount;

  const newPayment = await addPayment({
    project_id: Number(projectId),
    project_name: project.name,
    type: "maintenance",
    label: `Mantenimiento ${monthLabel}`,
    amount,
    currency: "PEN",
    due_date: nextDate,
    paid_date: null,
    status: "pending",
  });

  return NextResponse.json({ payment: newPayment });
}
