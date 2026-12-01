// app/(shop)/orders/page.tsx
//
// Daftar pesanan ala Shopee: tab per status.
//   Belum Dibayar = PENDING
//   Dikemas       = PAID + PROCESSING
//   Dikirim       = SHIPPED
//   Selesai       = COMPLETED
//   Dibatalkan    = CANCELLED

import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { getUserOrders, getUserOrderCounts } from "@/services/order.service";
import { AccountNav } from "@/components/account/AccountNav";
import { PayOrderButton } from "@/components/order/PayOrderButton";
import { CancelOrderButton } from "@/components/order/CancelOrderButton";

const TABS = [
  { key: "all", label: "Semua", statuses: null as string[] | null },
  { key: "unpaid", label: "Belum Dibayar", statuses: ["PENDING"] },
  { key: "packing", label: "Dikemas", statuses: ["PAID", "PROCESSING"] },
  { key: "shipped", label: "Dikirim", statuses: ["SHIPPED"] },
  { key: "completed", label: "Selesai", statuses: ["COMPLETED"] },
  { key: "cancelled", label: "Dibatalkan", statuses: ["CANCELLED"] },
];

const statusLabel: Record<string, string> = {
  PENDING: "Belum Dibayar",
  PAID: "Dikemas",
  PROCESSING: "Dikemas",
  SHIPPED: "Dikirim",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { tab } = await searchParams;
  const activeTab = TABS.find((t) => t.key === tab) ?? TABS[0];

  const [orders, counts] = await Promise.all([
    getUserOrders(session.user.id, activeTab.statuses ?? undefined),
    getUserOrderCounts(session.user.id),
  ]);

  const countFor = (statuses: string[] | null) =>
    statuses
      ? statuses.reduce((sum, s) => sum + (counts[s] ?? 0), 0)
      : Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <AccountNav />

      <div className="section-title mb-4">
        <span>Pesanan Saya</span>
      </div>

      {/* Tab status — bisa digeser horizontal di mobile */}
      <div className="scroll-rail mb-5 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => {
          const isActive = t.key === activeTab.key;
          const n = countFor(t.statuses);
          return (
            <Link
              key={t.key}
              href={t.key === "all" ? "/orders" : `/orders?tab=${t.key}`}
              className={`tag whitespace-nowrap ${isActive ? "" : "tag-ghost"}`}
              style={{ background: isActive ? "var(--ink)" : undefined }}
            >
              {t.label}
              {n > 0 && <span className="opacity-70">({n})</span>}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div
          className="flex flex-col items-center gap-3 py-14 text-center"
          style={{ border: "1px dashed var(--line)", borderRadius: "4px" }}
        >
          <span className="stamp">Kosong</span>
          <p className="text-[13px]" style={{ color: "var(--gray)" }}>
            Belum ada pesanan di bagian ini.
          </p>
          <Link href="/products" className="btn btn-outline mt-1">
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="p-4"
              style={{ border: "1px solid var(--line)", borderRadius: "4px", background: "#fff" }}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[13.5px] font-semibold">{order.seller.storeName}</p>
                <span className="tag tag-ghost" style={{ paddingLeft: "12px" }}>
                  {statusLabel[order.status] ?? order.status}
                </span>
              </div>

              <div className="space-y-3">
                {order.items.slice(0, 2).map((item) => (
                  <div key={item.id} className="flex gap-3">
                    {item.variant.product.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.variant.product.images[0].url}
                        alt={item.variant.product.name}
                        className="h-14 w-14 object-cover"
                        style={{ borderRadius: "3px" }}
                      />
                    ) : (
                      <div className="h-14 w-14" style={{ background: "var(--muted)", borderRadius: "3px" }} />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-medium">{item.variant.product.name}</p>
                      <p className="font-mono text-[10.5px]" style={{ color: "var(--gray)" }}>
                        {[item.variant.size, item.variant.color].filter(Boolean).join(" / ")} · x{item.qty}
                      </p>
                    </div>
                  </div>
                ))}
                {order.items.length > 2 && (
                  <p className="font-mono text-[10.5px]" style={{ color: "var(--gray)" }}>
                    +{order.items.length - 2} produk lainnya
                  </p>
                )}
              </div>

              <hr className="divider-dash" style={{ margin: "12px 0" }} />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase" style={{ color: "var(--gray)" }}>
                    Total Pesanan
                  </p>
                  <p className="product-price">Rp{order.totalPrice.toLocaleString("id-ID")}</p>
                </div>

                <div className="flex flex-wrap items-start gap-2">
                  <Link href={`/orders/${order.id}`} className="btn btn-outline">
                    Detail
                  </Link>
                  {order.status === "PENDING" && (
                    <>
                      <CancelOrderButton orderId={order.id} />
                      <PayOrderButton orderId={order.id} />
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}