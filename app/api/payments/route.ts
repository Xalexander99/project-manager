import { NextRequest, NextResponse } from "next/server";
import { updatePayment } from "@/lib/data";

export async function PATCH(req: NextRequest) {
  const { id, status, paid_date } = await req.json();
  if (!id || !status) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  const updated = await updatePayment(Number(id), {
    status,
    paid_date: status === "paid" ? (paid_date ?? new Date().toISOString().split("T")[0]) : null,
  });
  return NextResponse.json({ payments: updated });
}
