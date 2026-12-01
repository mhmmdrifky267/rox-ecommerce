// components/account/AccountNav.tsx
//
// Navigasi antar "section" area akun (gaya Shopee): Profil, Pesanan, Notifikasi.
// Dipasang di bagian atas halaman /profile, /orders, dan /notifications.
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
    <nav className="mb-6 flex gap-2 overflow-x-auto" aria-label="Menu akun">
      {ITEMS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={active ? "tag" : "tag tag-ghost"}
            style={{ background: active ? "var(--ink)" : undefined }}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}