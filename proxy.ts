import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { sessionOptions, SessionData } from "@/lib/session";

function buildResponse(request: NextRequest, base: NextResponse): NextResponse {
  // Generate a per-request nonce for the Content-Security-Policy.
  // Next.js reads x-nonce from the request headers and applies it to its own
  // inline hydration scripts, eliminating the need for 'unsafe-inline'.
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  const csp = [
    "default-src 'self'",
    `script-src 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'", // Tailwind CSS requires unsafe-inline for styles
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  // Forward nonce to the page via request header so layout.tsx can read it
  const reqHeaders = new Headers(request.headers);
  reqHeaders.set("x-nonce", nonce);
  // Next.js toma el nonce para sus propios scripts de la CSP de la petición.
  reqHeaders.set("Content-Security-Policy", csp);

  const res = NextResponse.next({ request: { headers: reqHeaders } });

  // Copy original response cookies (iron-session writes them here)
  base.cookies.getAll().forEach((c) => res.cookies.set(c));

  res.headers.set("Content-Security-Policy", csp);
  return res;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api/auth") ||
    pathname === "/api/setup-db" ||
    pathname === "/login" ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico"
  ) {
    return buildResponse(request, NextResponse.next());
  }

  // Validate the actual session content, not just the cookie's existence.
  const base = NextResponse.next();
  const session = await getIronSession<SessionData>(request, base, sessionOptions);
  if (!session.isLoggedIn) {
    const isApiRoute = pathname.startsWith("/api/");
    if (isApiRoute) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return buildResponse(request, base);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
