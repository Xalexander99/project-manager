import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

const MAX_ATTEMPTS = 10;
const WINDOW_SECONDS = 15 * 60;

type RedisClient = { incr: (k: string) => Promise<number>; expire: (k: string, s: number) => Promise<void>; del: (k: string) => Promise<void> };
let redis: RedisClient | null = null;

async function getRedis(): Promise<RedisClient | null> {
  if (redis) return redis;
  if (process.env.REDIS_URL) {
    const { default: Redis } = await import("ioredis");
    const client = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 1, lazyConnect: true, enableOfflineQueue: false });
    redis = { incr: (k) => client.incr(k), expire: (k, s) => client.expire(k, s).then(() => {}), del: (k) => client.del(k).then(() => {}) };
    return redis;
  }
  return null;
}

const memStore = new Map<string, { count: number; resetAt: number }>();

async function incrementAttempts(ip: string): Promise<number> {
  const r = await getRedis();
  if (r) {
    const key = `login:${ip}`;
    const count = await r.incr(key);
    if (count === 1) await r.expire(key, WINDOW_SECONDS);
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
  const r = await getRedis();
  if (r) { await r.del(`login:${ip}`); return; }
  memStore.delete(ip);
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

  // Fast pre-check using in-memory store (Redis check happens inside incrementAttempts)
  const memRec = memStore.get(ip);
  if (memRec && Date.now() < memRec.resetAt && memRec.count >= MAX_ATTEMPTS) {
    const retryAfter = Math.ceil((memRec.resetAt - Date.now()) / 1000);
    return NextResponse.json(
      { error: "Demasiados intentos. Inténtalo más tarde." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const body = await req.json().catch(() => null);
  const password = body?.password;
  if (typeof password !== "string" || password.length === 0 || password.length > 200) {
    return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
  }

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
