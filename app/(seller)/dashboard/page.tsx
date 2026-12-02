// app/(seller)/dashboard/page.tsx

import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { getSellerStats } from "@/services/order.service";
import { ArrowUpRight, ClipboardList, MessageCircle, Package, Plus, Store } from "lucide-react";

export default async function SellerDashboardPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "SELLER" || !session.user.sellerId) {
    redirect("/login");
  }

  const stats = await getSellerStats(session.user.sellerId);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="section-title mb-6">
        <div className="flex items-center gap-3">
          <span>Dashboard Toko</span>
          <span className="stamp">Penjual</span>
        </div>
        <Link href="/dashboard/products/new" className="see-all">
          + Tambah Produk →
        </Link>
      </div>

      {/* KPI Manifest Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div
          className="rounded-md border p-5"
          style={{ background: "var(--ink)", color: "var(--paper)", borderColor: "var(--ink)" }}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">
            01 / Total Pendapatan
          </p>
          <p className="font-mono mt-2 text-2xl font-bold tracking-tight">
            Rp{stats.totalRevenue.toLocaleString("id-ID")}
          </p>
          <p className="mt-1.5 text-xs text-white/55">
            Dari pesanan yang sudah dibayar
          </p>
        </div>

        <div
          className="rounded-md border p-5"
          style={{ background: "var(--paper)", borderColor: "var(--line)" }}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--gray)" }}>
            02 / Total Pesanan
          </p>
          <p className="font-display mt-2 text-3xl font-black">{stats.totalOrders}</p>
          <p className="mt-1.5 text-xs" style={{ color: "var(--gray)" }}>
            Pesanan masuk keseluruhan
          </p>
        </div>

        <div
          className="rounded-md border p-5"
          style={{ background: "var(--paper)", borderColor: "var(--line)" }}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--gray)" }}>
            03 / Produk Terlaris
          </p>
          <p className="font-display mt-2 truncate text-xl font-extrabold">
            {stats.bestSellingProductName ?? "Belum ada data"}
          </p>
          <p className="font-mono mt-1.5 text-xs" style={{ color: "var(--stamp-blue)" }}>
            {stats.bestSellingProductName
              ? `${stats.bestSellingQty} unit terjual`
              : "Menunggu transaksi pertama"}
          </p>
        </div>
      </div>

      {/* Quick Workspace Grid */}
      <div className="mt-8">
        <p
          className="font-mono mb-3 text-[10.5px] font-semibold uppercase tracking-[0.16em]"
          style={{ color: "var(--gray)" }}
        >
          Aksi Cepat Toko
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: "/dashboard/orders",
              label: "Kelola Pesanan",
              desc: "Proses & kirim pesanan masuk",
              icon: ClipboardList,
            },
            {
              href: "/dashboard/products",
              label: "Kelola Produk",
              desc: "Atur stok, harga, dan diskon",
              icon: Package,
            },
            {
              href: "/dashboard/products/new",
              label: "Tambah Produk",
              desc: "Terbitkan item baru ke etalase",
              icon: Plus,
            },
            {
              href: "/dashboard/profile",
              label: "Profil & Alamat Toko",
              desc: "Atur lokasi gudang ongkir",
              icon: Store,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-md border bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[var(--ink)]"
                style={{ borderColor: "var(--line)" }}
              >
                <div className="flex items-center justify-between">
                  <Icon className="h-5 w-5" style={{ color: "var(--stamp-blue)" }} />
                  <ArrowUpRight className="h-4 w-4 opacity-40 transition-opacity group-hover:opacity-100" />
                </div>
                <div className="mt-4">
                  <p className="font-display text-[15px] font-extrabold">{item.label}</p>
                  <p className="mt-0.5 text-xs" style={{ color: "var(--gray)" }}>
                    {item.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <Link
          href="/chat"
          className="btn btn-outline inline-flex items-center gap-2 py-2.5 px-4 text-[12px]"
        >
          <MessageCircle className="h-4 w-4" />
          Buka Pesan Pembeli
        </Link>
      </div>
    </div>
  );
}
