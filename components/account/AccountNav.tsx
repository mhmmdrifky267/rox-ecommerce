// components/account/AccountNav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/profile", label: "Profil" },
  { href: "/orders", label: "Pesanan" },
  { href: "/chat", label: "Pesan" },
  { href: "/notifications", label: "Notifikasi" },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav className="scroll-rail mb-6 flex gap-2 overflow-x-auto pb-1" aria-label="Menu akun">
      {ITEMS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap ${active ? "tag" : "tag tag-ghost"}`}
            style={{ background: active ? "var(--ink)" : undefined }}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
