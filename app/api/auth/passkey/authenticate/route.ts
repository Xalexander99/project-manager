import { NextRequest, NextResponse } from "next/server";
import {
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import { sql } from "@vercel/postgres";
import { getSession } from "@/lib/session";

function getRpIdAndOrigin(req: NextRequest) {
  const host = req.headers.get("host") ?? "localhost:3000";
  const rpID = host.split(":")[0];
  const proto = rpID === "localhost" ? "http" : "https";
  const origin = `${proto}://${host}`;
  return { rpID, origin };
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

  await sql`UPDATE auth_users SET webauthn_challenge = ${options.challenge} WHERE username = 'alexander'`;

  return NextResponse.json(options);
}

export async function POST(req: NextRequest) {
  const { rpID, origin } = getRpIdAndOrigin(req);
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

  const session = await getSession();
  session.userId = user.id;
  session.isLoggedIn = true;
  await session.save();

  return NextResponse.json({ ok: true });
}
