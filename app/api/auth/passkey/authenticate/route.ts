import { NextRequest, NextResponse } from "next/server";
import {
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS ?? "http://localhost:3000").split(",").map((s) => s.trim()),
);

const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "alexander";

function getRpIdAndOrigin(req: NextRequest) {
  const host = req.headers.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const origin = `${proto}://${host}`;
  if (!ALLOWED_ORIGINS.has(origin)) {
    throw new Error(`Origen no permitido: ${origin}`);
  }
  return { rpID: host.split(":")[0], origin };
}

export async function GET(req: NextRequest) {
  const { rpID } = getRpIdAndOrigin(req);

  // Empty allowCredentials = discoverable credential mode.
  // The browser/device finds the passkey for this RP_ID on its own,
  // which works across all registered devices without ID mismatch issues.
  const options = await generateAuthenticationOptions({
    rpID,
    userVerification: "required",
    allowCredentials: [],
  });

  await sql`UPDATE auth_users SET webauthn_challenge = ${options.challenge} WHERE username = ${ADMIN_USERNAME}`;

  return NextResponse.json(options);
}

export async function POST(req: NextRequest) {
  const { rpID, origin } = getRpIdAndOrigin(req);
  const body = await req.json();
  const { rows } = await sql`SELECT id, webauthn_challenge FROM auth_users WHERE username = ${ADMIN_USERNAME}`;
  const user = rows[0];
  if (!user || !user.webauthn_challenge) {
    return NextResponse.json({ error: "Autenticación fallida" }, { status: 400 });
  }

  const credentialId = body.id;
  if (typeof credentialId !== "string") {
    return NextResponse.json({ error: "Autenticación fallida" }, { status: 400 });
  }
  const { rows: passkeys } = await sql`SELECT * FROM passkeys WHERE credential_id = ${credentialId}`;
  if (passkeys.length === 0) return NextResponse.json({ error: "Passkey no encontrado" }, { status: 400 });

  const passkey = passkeys[0];

  const verification = await verifyAuthenticationResponse({
    response: body,
    expectedChallenge: user.webauthn_challenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    credential: {
      id: passkey.credential_id,
      publicKey: Buffer.from(passkey.public_key, "base64url"),
      counter: passkey.counter,
      transports: passkey.transports?.split(",").filter(Boolean) ?? [],
    },
  });

  if (!verification.verified) return NextResponse.json({ error: "Autenticación fallida" }, { status: 401 });

  await sql`UPDATE passkeys SET counter = ${verification.authenticationInfo.newCounter} WHERE id = ${passkey.id}`;
  // El challenge es de un solo uso: se invalida para que la respuesta no pueda reutilizarse.
  await sql`UPDATE auth_users SET webauthn_challenge = NULL WHERE id = ${user.id}`;

  const session = await getSession();
  session.userId = user.id;
  session.isLoggedIn = true;
  await session.save();

  return NextResponse.json({ ok: true });
}
