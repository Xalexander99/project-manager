import { NextResponse } from "next/server";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

// Returns whether the current user has passkeys registered.
// Requires a valid session so unauthenticated callers can't probe security state.
// The login page calls this after a successful password login to decide whether
// to show the Face ID button on subsequent visits.
export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId) {
    return NextResponse.json({ hasPasskey: false });
  }
  const { rows } = await sql`SELECT COUNT(*) as count FROM passkeys WHERE user_id = ${session.userId}`;
  return NextResponse.json({ hasPasskey: Number(rows[0].count) > 0 });
}
