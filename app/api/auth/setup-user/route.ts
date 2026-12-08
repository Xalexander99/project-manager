import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { sql } from "@vercel/postgres";

export async function GET() {
  try {
    const { rows } = await sql`SELECT id FROM auth_users WHERE username = 'alexander'`;
    if (rows.length > 0) {
      return NextResponse.json({ ok: true, message: "Usuario ya existe" });
    }

    const passwordHash = await hash("Huaraca99_", 12);
    await sql`INSERT INTO auth_users (username, password_hash) VALUES ('alexander', ${passwordHash})`;

    return NextResponse.json({ ok: true, message: "Usuario creado" });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
