import { NextRequest, NextResponse } from "next/server";
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

const RP_NAME = "Mis Proyectos";

const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS ?? "http://localhost:3000").split(",").map((s) => s.trim()),
);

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
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const { rpID } = getRpIdAndOrigin(req);
  const adminUsername = process.env.ADMIN_USERNAME ?? "alexander";
  const { rows } = await sql`SELECT id FROM auth_users WHERE username = ${adminUsername}`;
  const userId = rows[0].id;

  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID,
    userID: new TextEncoder().encode(userId),
    userName: adminUsername,
    userDisplayName: adminUsername,
    attestationType: "none",
    authenticatorSelection: {
      authenticatorAttachment: "platform",
      requireResidentKey: true,
      userVerification: "required",
    },
  });

  await sql`UPDATE auth_users SET webauthn_challenge = ${options.challenge} WHERE id = ${userId}`;

  return NextResponse.json(options);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const { rpID, origin } = getRpIdAndOrigin(req);
  const body = await req.json();
  const adminUsername = process.env.ADMIN_USERNAME ?? "alexander";
  const { rows } = await sql`SELECT id, webauthn_challenge FROM auth_users WHERE username = ${adminUsername}`;
  const user = rows[0];

  const verification = await verifyRegistrationResponse({
    response: body,
    expectedChallenge: user.webauthn_challenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
  });

  if (!verification.verified || !verification.registrationInfo) {
    return NextResponse.json({ error: "Verificación fallida" }, { status: 400 });
  }

  const { credential } = verification.registrationInfo;
  // credential.id is already a Base64URLString — do NOT re-encode it.
  // credential.publicKey is Uint8Array — convert to base64url for storage.
  await sql`
    INSERT INTO passkeys (user_id, credential_id, public_key, counter, device_type, backed_up, transports)
    VALUES (
      ${user.id},
      ${credential.id},
      ${Buffer.from(credential.publicKey).toString("base64url")},
      ${credential.counter},
      ${verification.registrationInfo.credentialDeviceType},
      ${verification.registrationInfo.credentialBackedUp},
      ${body.response?.transports?.join(",") ?? ""}
    )
    ON CONFLICT (credential_id) DO UPDATE
      SET public_key = EXCLUDED.public_key,
          counter    = EXCLUDED.counter
  `;

  return NextResponse.json({ ok: true });
}
