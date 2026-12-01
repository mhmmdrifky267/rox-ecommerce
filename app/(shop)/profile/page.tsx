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
      <div className="mx-auto max-w-2xl px-4 py-10">
        <AccountNav />
        <section className="rounded-md border p-6 text-center">
          <h1 className="font-display text-2xl font-extrabold">Profil Saya</h1>
          <p className="mt-3 text-sm" style={{ color: "var(--gray)" }}>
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
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <AccountNav />
      <h1 className="font-display mb-4 text-2xl font-extrabold">Profil Saya</h1>

      <section
        className="mb-4 flex items-center gap-4 rounded-md border p-4 sm:p-5"
        style={{ borderColor: "var(--line)", background: "var(--paper)" }}
        aria-label="Informasi akun"
      >
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold"
          style={{ background: "var(--muted)", color: "var(--stamp-blue)" }}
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
            className="mt-2 inline-flex items-center gap-1 rounded-sm px-2 py-1 text-[10px] font-semibold uppercase tracking-wide"
            style={{ background: "var(--canvas)", color: "var(--stamp-blue)" }}
          >
            {session.user.role === "SELLER" ? "Pembeli · Penjual" : "Pembeli"}
          </span>
        </div>
        <ShoppingBag className="hidden h-6 w-6 shrink-0 sm:block" style={{ color: "var(--line-strong)" }} />
      </section>

      <section
        className="mb-4 rounded-md border p-4 sm:p-5"
        style={{ borderColor: "var(--line)", background: "var(--paper)" }}
        aria-labelledby="buyer-heading"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="buyer-heading" className="font-display text-lg font-bold">
            Area Pembeli
          </h2>
          <Link href="/orders" className="text-xs font-medium" style={{ color: "var(--stamp-blue)" }}>
            Semua pesanan <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-1">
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
                className="relative flex min-h-20 flex-col items-center justify-center gap-2 rounded-sm px-1 py-2 text-center transition-colors hover:bg-black/[0.03]"
                aria-label={`${shortcut.label}${count > 0 ? `, ${count} pesanan` : ""}`}
              >
                <span className="relative">
                  <Icon className="h-6 w-6" strokeWidth={1.7} />
                  {count > 0 && (
                    <span
                      className="absolute -right-3 -top-2 min-w-5 rounded-full px-1 text-[10px] leading-5 text-white"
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

        <div className="mt-3 border-t pt-2" style={{ borderColor: "var(--line)" }}>
          <Link
            href="/wishlist"
            className="flex min-h-11 items-center gap-3 py-2 text-sm"
          >
            <Heart className="h-5 w-5 shrink-0" strokeWidth={1.7} />
            <span className="flex-1">Wishlist Saya</span>
            <ChevronRight className="h-4 w-4" style={{ color: "var(--gray)" }} />
          </Link>
        </div>
      </section>

      <section
        className="mb-4 rounded-md border p-4 sm:p-5"
        style={{ borderColor: "var(--line)", background: "var(--paper)" }}
        aria-labelledby="address-heading"
      >
        <div className="mb-3 flex items-center gap-2">
          <MapPin className="h-5 w-5" style={{ color: "var(--stamp-blue)" }} />
          <h2 id="address-heading" className="font-display text-lg font-bold">
            Alamat Pengiriman
          </h2>
        </div>
        <AddressManager initialAddresses={addresses} />
      </section>

      {session.user.role === "SELLER" && (
        <section
          className="rounded-md border p-4 sm:p-5"
          style={{ borderColor: "var(--line)", background: "var(--paper)" }}
          aria-labelledby="seller-heading"
        >
          <div className="mb-4 flex items-center gap-2">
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

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                  className="flex min-h-12 items-center gap-3 rounded-sm border px-3 py-2 text-sm transition-colors hover:bg-black/[0.03]"
                  style={{ borderColor: "var(--line)" }}
                >
                  <Icon className="h-5 w-5 shrink-0" style={{ color: "var(--stamp-blue)" }} />
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight className="h-4 w-4" style={{ color: "var(--gray)" }} />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <div className="mt-6 md:hidden">
        <LogoutButton />
      </div>
    </div>
  );
}