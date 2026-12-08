import { NextRequest, NextResponse } from "next/server";
import {
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

const RP_ID = process.env.NODE_ENV === "production" ? "alexrh-projects.vercel.app" : "localhost";
const ORIGIN = process.env.NODE_ENV === "production"
  ? "https://alexrh-projects.vercel.app"
  : "http://localhost:3000";

export async function GET() {
  const { rows: passkeys } = await sql`SELECT credential_id FROM passkeys`;

  const options = await generateAuthenticationOptions({
    rpID: RP_ID,
    userVerification: "required",
    allowCredentials: passkeys.map((p) => ({
      id: p.credential_id,
      type: "public-key" as const,
    })),
  });

  await sql`UPDATE auth_users SET webauthn_challenge = ${options.challenge} WHERE username = 'alexander'`;

  return NextResponse.json(options);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { rows } = await sql`SELECT id, webauthn_challenge FROM auth_users WHERE username = 'alexander'`;
  const user = rows[0];

  const credentialId = body.id;
  const { rows: passkeys } = await sql`SELECT * FROM passkeys WHERE credential_id = ${credentialId}`;
  if (passkeys.length === 0) return NextResponse.json({ error: "Passkey no encontrado" }, { status: 400 });

  const passkey = passkeys[0];

  const verification = await verifyAuthenticationResponse({
    response: body,
    expectedChallenge: user.webauthn_challenge,
    expectedOrigin: ORIGIN,
    expectedRPID: RP_ID,
    credential: {
      id: passkey.credential_id,
      publicKey: Buffer.from(passkey.public_key, "base64url"),
      counter: passkey.counter,
      transports: passkey.transports?.split(",").filter(Boolean) ?? [],
    },
  });

  if (!verification.verified) return NextResponse.json({ error: "Autenticación fallida" }, { status: 401 });

  await sql`UPDATE passkeys SET counter = ${verification.authenticationInfo.newCounter} WHERE id = ${passkey.id}`;

  const session = await getSession();
  session.userId = user.id;
  session.isLoggedIn = true;
  await session.save();

  return NextResponse.json({ ok: true });
}
