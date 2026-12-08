import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  const { password } = await req.json();

  const { rows } = await sql`SELECT id, password_hash FROM auth_users WHERE username = 'alexander'`;
  if (rows.length === 0) {
    return NextResponse.json({ error: "Usuario no encontrado" }, { status: 401 });
  }

  const valid = await compare(password, rows[0].password_hash);
  if (!valid) {
    return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 });
  }

  const session = await getSession();
  session.userId = rows[0].id;
  session.isLoggedIn = true;
  await session.save();

  return NextResponse.json({ ok: true });
}
