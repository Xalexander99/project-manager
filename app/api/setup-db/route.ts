import { NextResponse } from "next/server";
import { sql } from "@vercel/postgres";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  try {
    // Create tables
    await sql`
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        url VARCHAR(255),
        platform VARCHAR(255),
        dashboard_url VARCHAR(255),
        description TEXT,
        color VARCHAR(7),
        status VARCHAR(50) DEFAULT 'unknown',
        created_at DATE
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id),
        project_name VARCHAR(255),
        type VARCHAR(50),
        label VARCHAR(255),
        amount DECIMAL(10, 2),
        currency VARCHAR(3) DEFAULT 'PEN',
        due_date DATE,
        paid_date DATE,
        status VARCHAR(50) DEFAULT 'pending'
      )
    `;

    // Seed projects (skip if already exist)
    const { rowCount: projectCount } = await sql`SELECT 1 FROM projects LIMIT 1`;
    if (!projectCount || projectCount === 0) {
      await sql`
        INSERT INTO projects (name, url, platform, dashboard_url, description, color, status, created_at) VALUES
        ('Tochiro Ventas', 'https://tochiro-ventas.bl-app.workers.dev/', 'Cloudflare Workers', 'https://dash.cloudflare.com', 'App de ventas', '#F59E0B', 'unknown', '2026-12-01'),
        ('Tochiro Web', 'https://tochiro.pages.dev/', 'Cloudflare Pages', 'https://dash.cloudflare.com', 'Sitio web principal', '#6366F1', 'unknown', '2026-12-01')
      `;

      await sql`
        INSERT INTO payments (project_id, project_name, type, label, amount, currency, due_date, paid_date, status) VALUES
        (1, 'Tochiro Ventas', 'installment', 'Cuota 1 de 3', 200, 'PEN', '2026-12-01', NULL, 'pending'),
        (1, 'Tochiro Ventas', 'installment', 'Cuota 2 de 3', 100, 'PEN', '2027-01-01', NULL, 'pending'),
        (1, 'Tochiro Ventas', 'installment', 'Cuota 3 de 3', 100, 'PEN', '2027-02-01', NULL, 'pending'),
        (1, 'Tochiro Ventas', 'maintenance', 'Mantenimiento diciembre', 50, 'PEN', '2026-12-01', NULL, 'pending'),
        (2, 'Tochiro Web', 'one-time', 'Pago único desarrollo', 50, 'PEN', '2026-12-01', '2026-12-08', 'paid'),
        (2, 'Tochiro Web', 'maintenance', 'Mantenimiento diciembre', 15, 'PEN', '2026-12-01', NULL, 'pending')
      `;
    }

    // Auth tables
    await sql`
      CREATE TABLE IF NOT EXISTS auth_users (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        webauthn_challenge TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS passkeys (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        user_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
        credential_id TEXT NOT NULL UNIQUE,
        public_key TEXT NOT NULL,
        counter INTEGER NOT NULL DEFAULT 0,
        device_type TEXT,
        backed_up BOOLEAN DEFAULT FALSE,
        transports TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    return NextResponse.json({ ok: true, message: "Base de datos configurada correctamente" });
  } catch (error) {
    console.error("[setup-db]", error);
    return NextResponse.json({ ok: false, error: "Error interno" }, { status: 500 });
  }
}
