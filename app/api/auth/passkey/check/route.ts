import { NextResponse } from "next/server";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

// Called by the login page (unauthenticated) to decide whether to show the
// Face ID button, and also from inside the app to reflect per-user state.
// When logged in, filters by the current user's passkeys.
// When not logged in, checks whether any passkeys exist in the system (safe
// for a single-user personal app — worst case reveals "passkeys are set up").
export async function GET() {
  const session = await getSession();

  if (session.isLoggedIn && session.userId) {
    const { rows } = await sql`SELECT COUNT(*) as count FROM passkeys WHERE user_id = ${session.userId}`;
    return NextResponse.json({ hasPasskey: Number(rows[0].count) > 0 });
  }

  // Unauthenticated (login page) — global count is enough to show/hide button
  const { rows } = await sql`SELECT COUNT(*) as count FROM passkeys`;
  return NextResponse.json({ hasPasskey: Number(rows[0].count) > 0 });
}
