"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CreditCard } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { Suspense } from "react";

const links = [
  { href: "/", label: "Proyectos", icon: LayoutDashboard },
  { href: "/payments", label: "Cobros", icon: CreditCard },
];

function NavLinks() {
  const path = usePathname();
  return (
    <nav className="flex-1 px-3 py-4 space-y-0.5">
      {links.map(({ href, label, icon: Icon }) => {
        const active = path === href;
        return (
          <Link
            key={href}
            href={href}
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
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside
      className="fixed left-0 top-0 h-screen w-56 flex flex-col z-20 border-r"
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
        <NavLinks />
      </Suspense>

      <div className="px-3 py-4 border-t flex items-center justify-between" style={{ borderColor: "var(--b0)" }}>
        <span className="text-xs" style={{ color: "var(--t3)" }}>v1.0</span>
        <ThemeToggle />
      </div>
    </aside>
  );
}
