import { NextRequest, NextResponse } from "next/server";
import { updatePayment, deletePayment } from "@/lib/data";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const updated = await updatePayment(Number(id), body);
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await deletePayment(Number(id));
  return NextResponse.json({ ok: true });
}
