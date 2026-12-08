import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { sql } from "@vercel/postgres";

// Only available in non-production environments.
// Set ADMIN_PASSWORD env var before calling this endpoint.
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return NextResponse.json({ error: "ADMIN_PASSWORD env var not set" }, { status: 500 });
  }

  try {
    const adminUsername = process.env.ADMIN_USERNAME ?? "alexander";
    const { rows } = await sql`SELECT id FROM auth_users WHERE username = ${adminUsername}`;
    if (rows.length > 0) {
      return NextResponse.json({ ok: true, message: "Usuario ya existe" });
    }

    const passwordHash = await hash(adminPassword, 12);
    await sql`INSERT INTO auth_users (username, password_hash) VALUES (${adminUsername}, ${passwordHash})`;

    return NextResponse.json({ ok: true, message: "Usuario creado" });
  } catch (error) {
    console.error("[setup-user]", error);
    return NextResponse.json({ ok: false, error: "Error interno" }, { status: 500 });
  }
}
