import { NextResponse } from "next/server";
import { fixPaymentDatesToFirstOfMonth } from "@/lib/data";

export async function POST() {
  const updated = await fixPaymentDatesToFirstOfMonth();
  return NextResponse.json({ ok: true, updated });
}
