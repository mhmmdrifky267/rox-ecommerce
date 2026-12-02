// components/seller/SellerNav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ClipboardList, MessageCircle, Package, Plus, Store } from "lucide-react";

const SELLER_LINKS = [
  { href: "/dashboard", label: "Ringkasan", icon: BarChart3, exact: true },
  { href: "/dashboard/products", label: "Produk", icon: Package, exact: false },
  { href: "/dashboard/orders", label: "Pesanan Masuk", icon: ClipboardList, exact: false },
  { href: "/dashboard/profile", label: "Profil Toko", icon: Store, exact: false },
  { href: "/chat", label: "Pesan", icon: MessageCircle, exact: false },
];

export function SellerNav() {
  const pathname = usePathname();

  return (
    <div
      className="border-b"
      style={{ background: "var(--paper)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <nav className="scroll-rail flex items-center gap-2 overflow-x-auto" aria-label="Navigasi toko">
          {SELLER_LINKS.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`tag whitespace-nowrap ${active ? "" : "tag-ghost"}`}
                style={{
                  background: active ? "var(--ink)" : undefined,
                  paddingLeft: "12px",
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/dashboard/products/new"
          className="tag hidden shrink-0 sm:inline-flex"
          style={{ background: "var(--stamp-red)", paddingLeft: "12px" }}
        >
          <Plus className="h-3.5 w-3.5" />
          Tambah Produk
        </Link>
      </div>
    </div>
  );
}
