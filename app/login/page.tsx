"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { startAuthentication } from "@simplewebauthn/browser";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const [hasPasskey, setHasPasskey] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/auth/passkey/check")
      .then((r) => r.json())
      .then((d) => setHasPasskey(d.hasPasskey))
      .catch(() => setHasPasskey(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Error al iniciar sesión");
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  }

  async function handlePasskeyLogin() {
    setPasskeyLoading(true);
    setError("");
    try {
      const optRes = await fetch("/api/auth/passkey/authenticate");
      const options = await optRes.json();
      const assertion = await startAuthentication({ optionsJSON: options });

      const verifyRes = await fetch("/api/auth/passkey/authenticate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(assertion),
      });

      if (!verifyRes.ok) {
        const d = await verifyRes.json();
        setError(d.error || "No se pudo autenticar con biometría");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (e: unknown) {
      if (e instanceof Error && e.name !== "NotAllowedError") {
        setError("Error al usar biometría. Intenta con contraseña.");
      }
    } finally {
      setPasskeyLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-6 p-6 sm:p-8 rounded-2xl border border-border bg-card shadow-xl">
        {/* Logo / Header */}
        <div className="text-center space-y-2">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto text-white text-sm font-bold"
            style={{ background: "linear-gradient(135deg, #7C3AED, #A855F7)" }}
          >
            MP
          </div>
          <h1 className="text-xl font-bold tracking-tight">Mis Proyectos</h1>
          <p className="text-sm text-muted-foreground">Inicia sesión para continuar</p>
        </div>

        {/* Face ID — solo si ya está registrado */}
        {hasPasskey && (
          <button
            onClick={handlePasskeyLogin}
            disabled={passkeyLoading}
            className="w-full h-12 rounded-xl text-sm font-semibold hover:opacity-90 active:scale-[0.98] disabled:opacity-50 transition-all flex items-center justify-center gap-2.5 text-white"
            style={{ background: "linear-gradient(135deg, #7C3AED, #A855F7)" }}
          >
            <span className="text-xl">🔐</span>
            {passkeyLoading ? "Autenticando..." : "Entrar con Face ID"}
          </button>
        )}

        {/* Divider */}
        {hasPasskey && (
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-2 text-muted-foreground">o con contraseña</span>
            </div>
          </div>
        )}

        {/* Password form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Usuario</label>
            <div className="flex h-11 w-full rounded-lg border border-input bg-muted px-3 py-2 text-sm text-muted-foreground items-center select-none">
              alexander
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              className="flex h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-transparent transition-colors"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 active:scale-[0.98] disabled:opacity-50 transition-all"
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        {/* Hint para cuando no hay passkey */}
        {hasPasskey === false && (
          <p className="text-xs text-center text-muted-foreground">
            Después de entrar puedes registrar Face ID desde la app
          </p>
        )}
      </div>
    </div>
  );
}
