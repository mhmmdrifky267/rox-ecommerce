// app/(shop)/profile/page.tsx

import { auth } from "@/auth";
import { getAddresses } from "@/services/address.service";
import { getUserOrderCounts } from "@/services/order.service";
import { AddressManager } from "@/components/address/AddressManager";
import { AccountNav } from "@/components/account/AccountNav";
import { LogoutButton } from "@/components/account/LogoutButton";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Heart,
  MapPin,
  PackageCheck,
  Plus,
  ShoppingBag,
  Store,
  Truck,
  WalletCards,
} from "lucide-react";

const ORDER_SHORTCUTS = [
  { tab: "unpaid", label: "Belum bayar", statuses: ["PENDING"], icon: WalletCards },
  { tab: "packing", label: "Dikemas", statuses: ["PAID", "PROCESSING"], icon: PackageCheck },
  { tab: "shipped", label: "Dikirim", statuses: ["SHIPPED"], icon: Truck },
  { tab: "completed", label: "Selesai", statuses: ["COMPLETED"], icon: CheckCircle2 },
];

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <AccountNav />
        <section
          className="mx-auto max-w-md rounded-md border p-8 text-center"
          style={{ borderColor: "var(--line)", background: "var(--paper)" }}
        >
          <span className="stamp mb-3">Akses Akun</span>
          <h1 className="font-display text-2xl font-extrabold">Profil Saya</h1>
          <p className="mt-2 text-sm" style={{ color: "var(--gray)" }}>
            Silakan masuk terlebih dahulu untuk melihat dan mengelola profil Anda.
          </p>
          <Link href="/login" className="btn btn-primary mt-6">
            Masuk
          </Link>
        </section>
      </div>
    );
  }

  const [addresses, orderCounts] = await Promise.all([
    getAddresses(session.user.id),
    getUserOrderCounts(session.user.id),
  ]);
  const displayName = session.user.name || session.user.email || "Pengguna";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <AccountNav />
      <div className="section-title mb-6">
        <span>Profil Saya</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        {/* Kolom Kiri: Identitas, Area Pembeli, Workspace Penjual */}
        <div className="space-y-4">
          <section
            className="flex items-center gap-4 rounded-md border p-4 sm:p-5"
            style={{ borderColor: "var(--line)", background: "var(--paper)" }}
            aria-label="Informasi akun"
          >
            <div
              className="font-display flex h-15 w-15 shrink-0 items-center justify-center rounded-full border text-lg font-extrabold"
              style={{ background: "var(--ink)", color: "var(--paper)", borderColor: "var(--ink)" }}
              aria-hidden="true"
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-bold">{displayName}</p>
              {session.user.email && (
                <p className="truncate text-sm" style={{ color: "var(--gray)" }}>
                  {session.user.email}
                </p>
              )}
              <span
                className="font-mono mt-2 inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                style={{ background: "var(--canvas)", color: "var(--stamp-blue)", border: "1px solid var(--line)" }}
              >
                {session.user.role === "SELLER" ? "Pembeli · Penjual" : "Pembeli"}
              </span>
            </div>
            <ShoppingBag className="hidden h-6 w-6 shrink-0 sm:block" style={{ color: "var(--line-strong)" }} />
          </section>

          <section
            className="rounded-md border p-4 sm:p-5"
            style={{ borderColor: "var(--line)", background: "var(--paper)" }}
            aria-labelledby="buyer-heading"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="buyer-heading" className="font-display text-lg font-bold">
                Area Pembeli
              </h2>
              <Link href="/orders" className="see-all">
                Semua pesanan →
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
              {ORDER_SHORTCUTS.map((shortcut) => {
                const count = shortcut.statuses.reduce(
                  (total, status) => total + (orderCounts[status] ?? 0),
                  0
                );
                const Icon = shortcut.icon;

                return (
                  <Link
                    key={shortcut.tab}
                    href={`/orders?tab=${shortcut.tab}`}
                    className="relative flex min-h-20 flex-col items-center justify-center gap-2 rounded-sm border bg-white px-1 py-2 text-center transition-colors hover:border-[var(--ink)]"
                    style={{ borderColor: "var(--line)" }}
                    aria-label={`${shortcut.label}${count > 0 ? `, ${count} pesanan` : ""}`}
                  >
                    <span className="relative">
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.7} />
                      {count > 0 && (
                        <span
                          className="font-mono absolute -right-3 -top-2 min-w-5 rounded-full px-1 text-[10px] leading-5 text-white"
                          style={{ background: "var(--stamp-red)" }}
                        >
                          {count > 99 ? "99+" : count}
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] leading-tight sm:text-xs">
                      {shortcut.label}
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 border-t border-dashed pt-2" style={{ borderColor: "var(--line)" }}>
              <Link
                href="/wishlist"
                className="flex min-h-11 items-center gap-3 rounded-sm px-2 py-2 text-sm transition-colors hover:bg-black/[0.03]"
              >
                <Heart className="h-5 w-5 shrink-0" style={{ color: "var(--stamp-red)" }} strokeWidth={1.7} />
                <span className="flex-1 font-medium">Wishlist Saya</span>
                <ChevronRight className="h-4 w-4" style={{ color: "var(--gray)" }} />
              </Link>
            </div>
          </section>

          {session.user.role === "SELLER" && (
            <section
              className="rounded-md border p-5"
              style={{ borderColor: "var(--line)", background: "var(--paper)" }}
              aria-labelledby="seller-heading"
            >
              <div className="mb-4 flex items-center gap-2.5">
                <Store className="h-5 w-5" style={{ color: "var(--stamp-red)" }} />
                <div>
                  <h2 id="seller-heading" className="font-display text-lg font-bold">
                    Workspace Penjual
                  </h2>
                  <p className="text-xs" style={{ color: "var(--gray)" }}>
                    Kelola toko dan pesananmu
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {[
                  { href: "/dashboard/products", label: "Kelola Produk", icon: ShoppingBag },
                  { href: "/dashboard/orders", label: "Kelola Pesanan", icon: ClipboardList },
                  { href: "/dashboard", label: "Statistik Toko", icon: BarChart3 },
                  { href: "/dashboard/products/new", label: "Tambah Produk Baru", icon: Plus },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex min-h-12 items-center gap-3 rounded-sm border bg-white px-3 py-2 text-sm font-medium transition-colors hover:border-[var(--ink)]"
                      style={{ borderColor: "var(--line)" }}
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" style={{ color: "var(--stamp-blue)" }} />
                      <span className="flex-1">{item.label}</span>
                      <ChevronRight className="h-4 w-4" style={{ color: "var(--gray)" }} />
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Kolom Kanan: Alamat Pengiriman */}
        <section
          className="rounded-md border p-5"
          style={{ borderColor: "var(--line)", background: "var(--paper)" }}
          aria-labelledby="address-heading"
        >
          <div className="mb-3 flex items-center gap-2 border-b pb-3" style={{ borderColor: "var(--line)" }}>
            <MapPin className="h-5 w-5" style={{ color: "var(--stamp-blue)" }} />
            <h2 id="address-heading" className="font-display text-lg font-bold">
              Alamat Pengiriman
            </h2>
          </div>
          <AddressManager initialAddresses={addresses} />
        </section>
      </div>

      <div className="mt-6 md:hidden">
        <LogoutButton />
      </div>
    </div>
  );
}
