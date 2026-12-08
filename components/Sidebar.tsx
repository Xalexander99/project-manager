"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, CreditCard, LogOut, Fingerprint } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { Suspense, useState, useEffect } from "react";
import { startRegistration } from "@simplewebauthn/browser";

const links = [
  { href: "/", label: "Proyectos", icon: LayoutDashboard },
  { href: "/payments", label: "Cobros", icon: CreditCard },
];

function NavLinks({ onClick }: { onClick?: () => void }) {
  const path = usePathname();
  return (
    <>
      {links.map(({ href, label, icon: Icon }) => {
        const active = path === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={onClick}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors"
            style={{
              background: active ? "var(--violet-bg)" : "transparent",
              color: active ? "var(--violet)" : "var(--t2)",
              fontWeight: active ? "500" : "400",
            }}
          >
            <Icon size={15} strokeWidth={active ? 2.2 : 1.8} />
            {label}
          </Link>
        );
      })}
    </>
  );
}

function LogoutButton() {
  const router = useRouter();
  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }
  return (
    <button
      onClick={handleLogout}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors hover:bg-destructive/10 hover:text-destructive"
      style={{ color: "var(--t3)" }}
    >
      <LogOut size={13} strokeWidth={1.8} />
      Salir
    </button>
  );
}

function RegisterPasskeyButton({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [registered, setRegistered] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/auth/passkey/check")
      .then((r) => r.json())
      .then((d) => setRegistered(d.hasPasskey))
      .catch(() => setRegistered(false));
  }, []);

  async function handleRegister() {
    setStatus("loading");
    try {
      const optRes = await fetch("/api/auth/passkey/register");
      if (!optRes.ok) throw new Error("No autenticado");
      const options = await optRes.json();
      const credential = await startRegistration({ optionsJSON: options });
      const verRes = await fetch("/api/auth/passkey/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credential),
      });
      if (!verRes.ok) throw new Error("Error al registrar");
      setStatus("ok");
      setRegistered(true);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  }

  // Ocultar si ya está registrado y el status no es de feedback temporal
  if (registered === true && status === "idle") return null;

  if (compact) {
    return (
      <button
        onClick={handleRegister}
        disabled={status === "loading"}
        className="flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors"
        style={{ color: status === "ok" ? "var(--green)" : status === "error" ? "var(--destructive)" : "var(--t3)" }}
        title="Registrar Face ID / Huella"
      >
        <Fingerprint size={20} strokeWidth={1.8} />
        <span className="text-[10px] font-medium">
          {status === "loading" ? "..." : status === "ok" ? "¡Listo!" : status === "error" ? "Error" : "Face ID"}
        </span>
      </button>
    );
  }

  return (
    <button
      onClick={handleRegister}
      disabled={status === "loading"}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors"
      style={{
        color: status === "ok" ? "var(--green)" : status === "error" ? "var(--destructive, #ef4444)" : "var(--t3)",
      }}
    >
      <Fingerprint size={13} strokeWidth={1.8} />
      {status === "loading" ? "Registrando..." : status === "ok" ? "¡Face ID activo!" : status === "error" ? "Error" : "Registrar Face ID"}
    </button>
  );
}

export function Sidebar() {
  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="fixed left-0 top-0 h-screen w-56 flex-col z-20 border-r hidden md:flex"
        style={{ background: "var(--s1)", borderColor: "var(--b0)" }}
      >
        <div className="px-5 py-5 border-b" style={{ borderColor: "var(--b0)" }}>
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
              style={{ background: "linear-gradient(135deg, #7C3AED, #A855F7)" }}
            >
              MP
            </div>
            <span className="text-sm font-semibold tracking-tight" style={{ color: "var(--t1)" }}>
              Mis Proyectos
            </span>
          </div>
        </div>

        <Suspense fallback={<nav className="flex-1 px-3 py-4" />}>
          <nav className="flex-1 px-3 py-4 space-y-0.5">
            <NavLinks />
          </nav>
        </Suspense>

        <div className="px-3 py-3 border-t space-y-1" style={{ borderColor: "var(--b0)" }}>
          <RegisterPasskeyButton />
          <div className="flex items-center justify-between">
            <LogoutButton />
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: "var(--t3)" }}>v1.0</span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header
        className="fixed top-0 left-0 right-0 h-14 flex items-center justify-between px-4 z-20 border-b md:hidden"
        style={{ background: "var(--s1)", borderColor: "var(--b0)" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
            style={{ background: "linear-gradient(135deg, #7C3AED, #A855F7)" }}
          >
            MP
          </div>
          <span className="text-sm font-semibold" style={{ color: "var(--t1)" }}>Mis Proyectos</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav
        className="fixed bottom-0 left-0 right-0 h-16 flex items-center justify-around z-20 border-t md:hidden"
        style={{ background: "var(--s1)", borderColor: "var(--b0)" }}
      >
        <Suspense fallback={null}>
          <MobileNav />
        </Suspense>
      </nav>
    </>
  );
}

function MobileNav() {
  const path = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      {links.map(({ href, label, icon: Icon }) => {
        const active = path === href;
        return (
          <Link
            key={href}
            href={href}
            className="flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors"
            style={{ color: active ? "var(--violet)" : "var(--t3)" }}
          >
            <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        );
      })}
      <RegisterPasskeyButton compact />
      <button
        onClick={handleLogout}
        className="flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors"
        style={{ color: "var(--t3)" }}
      >
        <LogOut size={20} strokeWidth={1.8} />
        <span className="text-[10px] font-medium">Salir</span>
      </button>
    </>
  );
}
