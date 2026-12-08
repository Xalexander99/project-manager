import { NextRequest, NextResponse } from "next/server";
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

const RP_NAME = "Mis Proyectos";
const RP_ID = process.env.NODE_ENV === "production" ? "alexrh-projects.vercel.app" : "localhost";
const ORIGIN = process.env.NODE_ENV === "production"
  ? "https://alexrh-projects.vercel.app"
  : "http://localhost:3000";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const { rows } = await sql`SELECT id FROM auth_users WHERE username = 'alexander'`;
  const userId = rows[0].id;

  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID: RP_ID,
    userID: new TextEncoder().encode(userId),
    userName: "alexander",
    userDisplayName: "Alexander",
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

  const body = await req.json();
  const { rows } = await sql`SELECT id, webauthn_challenge FROM auth_users WHERE username = 'alexander'`;
  const user = rows[0];

  const verification = await verifyRegistrationResponse({
    response: body,
    expectedChallenge: user.webauthn_challenge,
    expectedOrigin: ORIGIN,
    expectedRPID: RP_ID,
  });

  if (!verification.verified || !verification.registrationInfo) {
    return NextResponse.json({ error: "Verificación fallida" }, { status: 400 });
  }

  const { credential } = verification.registrationInfo;
  await sql`
    INSERT INTO passkeys (user_id, credential_id, public_key, counter, device_type, backed_up, transports)
    VALUES (
      ${user.id},
      ${Buffer.from(credential.id).toString("base64url")},
      ${Buffer.from(credential.publicKey).toString("base64url")},
      ${credential.counter},
      ${verification.registrationInfo.credentialDeviceType},
      ${verification.registrationInfo.credentialBackedUp},
      ${body.response?.transports?.join(",") ?? ""}
    )
  `;

  return NextResponse.json({ ok: true });
}
