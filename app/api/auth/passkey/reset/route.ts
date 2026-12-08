import { NextResponse } from "next/server";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

// Deletes all passkeys so the user can re-register with correct encoding.
// Only accessible when logged in.
export async function POST() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  await sql`DELETE FROM passkeys WHERE user_id = ${session.userId}`;
  console.info(`[AUDIT] passkeys_reset userId=${session.userId}`);
  return NextResponse.json({ ok: true });
}
