import { NextResponse } from "next/server";
import { sql } from "@vercel/postgres";

export async function GET() {
  const { rows } = await sql`SELECT COUNT(*) as count FROM passkeys`;
  return NextResponse.json({ hasPasskey: Number(rows[0].count) > 0 });
}
