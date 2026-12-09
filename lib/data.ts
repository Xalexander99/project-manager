import { sql } from "@vercel/postgres";

export type ProjectStatus = "online" | "offline" | "unknown";

export interface Project {
  id: number;
  name: string;
  url: string;
  platform: string;
  dashboard_url: string;
  description: string;
  color: string;
  status: ProjectStatus;
  created_at: string;
}

export type PaymentType = "installment" | "one-time" | "maintenance";
export type PaymentStatus = "pending" | "paid" | "overdue";

export interface Payment {
  id: number;
  project_id: number;
  project_name: string;
  type: PaymentType;
  label: string;
  amount: number;
  currency: string;
  due_date: string;
  paid_date: string | null;
  status: PaymentStatus;
}

export async function getProjects(): Promise<Project[]> {
  if (!process.env.POSTGRES_URL) return [];
  const { rows } = await sql`SELECT * FROM projects ORDER BY id`;
  return rows as Project[];
}

export async function getPayments(): Promise<Payment[]> {
  if (!process.env.POSTGRES_URL) return [];
  const { rows } = await sql`
    SELECT id, project_id, project_name, type, label, amount::float, currency,
           TO_CHAR(due_date, 'YYYY-MM-DD') as due_date,
           TO_CHAR(paid_date, 'YYYY-MM-DD') as paid_date,
           status
    FROM payments ORDER BY due_date, id
  `;
  return rows as Payment[];
}

export async function updatePayment(id: number, updates: Partial<Payment>): Promise<Payment[]> {
  if ("amount" in updates) {
    await sql`UPDATE payments SET amount = ${updates.amount!} WHERE id = ${id}`;
  } else if ("due_date" in updates) {
    await sql`UPDATE payments SET due_date = ${updates.due_date!} WHERE id = ${id}`;
  } else if ("status" in updates) {
    const paidDate = updates.paid_date ?? null;
    await sql`UPDATE payments SET status = ${updates.status!}, paid_date = ${paidDate} WHERE id = ${id}`;
  }
  return getPayments();
}

export async function fixPaymentDatesToFirstOfMonth(): Promise<number> {
  const { rowCount } = await sql`
    UPDATE payments
    SET due_date = DATE_TRUNC('month', due_date)::date
    WHERE EXTRACT(DAY FROM due_date) != 1
  `;
  return rowCount ?? 0;
}

export async function deletePayment(id: number): Promise<void> {
  await sql`DELETE FROM payments WHERE id = ${id}`;
}

export async function addPayment(payment: Omit<Payment, "id">): Promise<Payment> {
  const { rows } = await sql`
    INSERT INTO payments (project_id, project_name, type, label, amount, currency, due_date, paid_date, status)
    VALUES (
      ${payment.project_id}, ${payment.project_name}, ${payment.type}, ${payment.label},
      ${payment.amount}, ${payment.currency}, ${payment.due_date}, ${payment.paid_date}, ${payment.status}
    )
    RETURNING *
  `;
  return rows[0] as Payment;
}

export function getTotalByProject(projectId: number, payments: Payment[]) {
  const projectPayments = payments.filter((p) => p.project_id === projectId);
  const total = projectPayments.reduce((sum, p) => sum + p.amount, 0);
  const paid = projectPayments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);
  return { total, paid, pending: total - paid };
}
