import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

// In-memory rate limiter: max 10 failed attempts per IP in a 15-minute window.
// Resets on successful login. Good enough for a single-user personal app.
const failedAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const now = Date.now();

  const record = failedAttempts.get(ip);
  if (record && now < record.resetAt && record.count >= MAX_ATTEMPTS) {
    const retryAfter = Math.ceil((record.resetAt - now) / 1000);
    return NextResponse.json(
      { error: "Demasiados intentos. Inténtalo más tarde." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const { password } = await req.json();

  const adminUsername = process.env.ADMIN_USERNAME ?? "alexander";
  const { rows } = await sql`SELECT id, password_hash FROM auth_users WHERE username = ${adminUsername}`;
  if (rows.length === 0) {
    return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
  }

  const valid = await compare(password, rows[0].password_hash);
  if (!valid) {
    const existing = failedAttempts.get(ip);
    if (!existing || now >= existing.resetAt) {
      failedAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    } else {
      existing.count += 1;
    }
    console.warn(`[AUDIT] login_failed ip=${ip} attempts=${failedAttempts.get(ip)?.count}`);
    return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
  }

  // Clear failed attempts on successful login
  failedAttempts.delete(ip);
  console.info(`[AUDIT] login_success ip=${ip}`);

  const session = await getSession();
  session.userId = rows[0].id;
  session.isLoggedIn = true;
  await session.save();

  return NextResponse.json({ ok: true });
}
