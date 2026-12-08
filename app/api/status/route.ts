import { NextRequest, NextResponse } from "next/server";

// Only these hosts can be pinged. Add new project URLs here as needed.
const ALLOWED_HOSTS = new Set(
  (process.env.STATUS_ALLOWED_HOSTS ?? "tochiro-ventas.bl-app.workers.dev,tochiro.pages.dev")
    .split(",")
    .map((h) => h.trim()),
);

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) return NextResponse.json({ status: "unknown" });

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return NextResponse.json({ status: "unknown" });
  }

  if (!ALLOWED_HOSTS.has(parsed.hostname)) {
    return NextResponse.json({ status: "unknown" });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeout);
    return NextResponse.json({ status: res.ok ? "online" : "offline", code: res.status });
  } catch {
    return NextResponse.json({ status: "offline" });
  }
}
