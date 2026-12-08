"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/", label: "Proyectos" },
  { href: "/payments", label: "Cobros" },
];

export function Navbar() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-10 border-b" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
      <div className="max-w-5xl mx-auto px-6 h-12 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="text-sm font-semibold tracking-tight" style={{ color: "var(--accent)" }}>
            mis proyectos
          </span>
          <nav className="flex gap-0.5">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="px-3 py-1.5 rounded-md text-sm transition-colors"
                style={{
                  background: path === l.href ? "var(--border)" : "transparent",
                  color: path === l.href ? "var(--text)" : "var(--muted)",
                  fontWeight: path === l.href ? "500" : "400",
                }}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
