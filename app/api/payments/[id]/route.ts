import { NextRequest, NextResponse } from "next/server";
import { updatePayment, deletePayment } from "@/lib/data";

const VALID_STATUSES = new Set(["pending", "paid", "overdue"]);
const VALID_TYPES = new Set(["installment", "one-time", "maintenance"]);

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const paymentId = parseId(id);
  if (paymentId === null) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  const body = await req.json();
  if (body.amount !== undefined && (typeof body.amount !== "number" || !Number.isFinite(body.amount) || body.amount < 0)) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }
  if (body.status !== undefined && !VALID_STATUSES.has(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  if (body.type !== undefined && !VALID_TYPES.has(body.type)) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }
  if (body.due_date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(body.due_date)) {
    return NextResponse.json({ error: "Invalid due_date format" }, { status: 400 });
  }
  const updated = await updatePayment(paymentId, body);
  console.info(`[AUDIT] payment_updated id=${id} changes=${JSON.stringify(body)}`);
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const paymentId = parseId(id);
  if (paymentId === null) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  await deletePayment(paymentId);
  console.info(`[AUDIT] payment_deleted id=${id}`);
  return NextResponse.json({ ok: true });
}
