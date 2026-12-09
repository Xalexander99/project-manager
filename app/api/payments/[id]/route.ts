import { NextRequest, NextResponse } from "next/server";
import { updatePayment, deletePayment } from "@/lib/data";

const VALID_STATUSES = new Set(["pending", "paid", "overdue"]);
const VALID_TYPES = new Set(["installment", "one-time", "maintenance"]);

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  if (body.status !== undefined && !VALID_STATUSES.has(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  if (body.type !== undefined && !VALID_TYPES.has(body.type)) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }
  if (body.due_date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(body.due_date)) {
    return NextResponse.json({ error: "Invalid due_date format" }, { status: 400 });
  }
  const updated = await updatePayment(Number(id), body);
  console.info(`[AUDIT] payment_updated id=${id} changes=${JSON.stringify(body)}`);
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await deletePayment(Number(id));
  console.info(`[AUDIT] payment_deleted id=${id}`);
  return NextResponse.json({ ok: true });
}
