"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CreditCard } from "lucide-react";

const links = [
  { href: "/", label: "Proyectos", icon: LayoutDashboard },
  { href: "/payments", label: "Cobros", icon: CreditCard },
];

export function SidebarNav() {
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
