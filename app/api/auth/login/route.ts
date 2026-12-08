import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

const MAX_ATTEMPTS = 10;
const WINDOW_SECONDS = 15 * 60;

// Distributed rate limiter using @vercel/kv (Redis).
// Falls back to in-memory when KV is not configured (local dev without KV).
let kv: { incr: (k: string) => Promise<number>; expire: (k: string, s: number) => Promise<void>; del: (k: string) => Promise<void> } | null = null;

if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
  import("@vercel/kv").then((m) => { kv = m.kv; });
}

const memStore = new Map<string, { count: number; resetAt: number }>();

async function incrementAttempts(ip: string): Promise<number> {
  if (kv) {
    const key = `login:${ip}`;
    const count = await kv.incr(key);
    if (count === 1) await kv.expire(key, WINDOW_SECONDS);
    return count;
  }
  const now = Date.now();
  const rec = memStore.get(ip);
  if (!rec || now >= rec.resetAt) {
    memStore.set(ip, { count: 1, resetAt: now + WINDOW_SECONDS * 1000 });
    return 1;
  }
  rec.count += 1;
  return rec.count;
}

async function clearAttempts(ip: string): Promise<void> {
  if (kv) { await kv.del(`login:${ip}`); return; }
  memStore.delete(ip);
}

async function getAttempts(ip: string): Promise<number> {
  if (kv) {
    const val = await kv.incr(`login:${ip}`);
    // Undo the incr we just did — we only want to read
    // Use memStore fallback instead of double-incrementing
    return val;
  }
  return memStore.get(ip)?.count ?? 0;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

  // Check current count before attempting
  const currentCount = memStore.get(ip)?.count ?? 0;
  if (!kv && currentCount >= MAX_ATTEMPTS) {
    const rec = memStore.get(ip)!;
    const retryAfter = Math.ceil((rec.resetAt - Date.now()) / 1000);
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
    const attempts = await incrementAttempts(ip);
    console.warn(`[AUDIT] login_failed ip=${ip} attempts=${attempts}`);
    if (attempts >= MAX_ATTEMPTS) {
      return NextResponse.json(
        { error: "Demasiados intentos. Inténtalo más tarde." },
        { status: 429, headers: { "Retry-After": String(WINDOW_SECONDS) } },
      );
    }
    return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
  }

  await clearAttempts(ip);
  console.info(`[AUDIT] login_success ip=${ip}`);

  const session = await getSession();
  session.userId = rows[0].id;
  session.isLoggedIn = true;
  await session.save();

  return NextResponse.json({ ok: true });
}
