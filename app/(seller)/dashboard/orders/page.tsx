// app/(seller)/dashboard/orders/page.tsx
"use client";

import { useEffect, useState } from "react";

type Order = {
  id: string;
  status: string;
  totalPrice: number;
  itemsTotal: number;
  shippingCost: number;
  courierName: string | null;
  courierService: string | null;
  createdAt: string;
  user: { name: string };
  address: {
    recipient: string;
    fullAddress: string;
    city: string;
    postalCode: string;
    phone: string;
  };
  items: {
    id: string;
    qty: number;
    variant: {
      size: string | null;
      color: string | null;
      product: { name: string; images: { url: string }[] };
    };
  }[];
};

const statusLabel: Record<string, string> = {
  PENDING: "Menunggu Pembayaran",
  PAID: "Sudah Dibayar",
  PROCESSING: "Diproses",
  SHIPPED: "Dikirim",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

const nextActionMap: Record<string, { label: string; nextStatus: string } | null> = {
  PENDING: null,
  PAID: { label: "Proses Pesanan", nextStatus: "PROCESSING" },
  PROCESSING: { label: "Kirim Pesanan", nextStatus: "SHIPPED" },
  SHIPPED: { label: "Tandai Selesai", nextStatus: "COMPLETED" },
  COMPLETED: null,
  CANCELLED: null,
};

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadOrders() {
    const res = await fetch("/api/seller/orders");
    if (res.ok) setOrders(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadOrders();
  }, []);

  async function handleUpdateStatus(orderId: string, nextStatus: string) {
    setUpdatingId(orderId);
    const res = await fetch(`/api/seller/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    setUpdatingId(null);

    if (res.ok) {
      loadOrders();
    } else {
      const data = await res.json();
      alert(data.error ?? "Gagal update status");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--gray)" }}>
          Memuat pesanan...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="section-title mb-6">
        <div className="flex items-baseline gap-3">
          <span>Pesanan Masuk</span>
          <span className="font-mono text-[11px] font-normal" style={{ color: "var(--gray)" }}>
            {orders.length} manifest
          </span>
        </div>
      </div>

      {orders.length === 0 ? (
        <div
          className="flex flex-col items-center gap-3 rounded-sm py-16 text-center"
          style={{ border: "1px dashed var(--line)", background: "var(--paper)" }}
        >
          <span className="stamp">Kosong</span>
          <p className="text-[13.5px]" style={{ color: "var(--gray)" }}>
            Belum ada pesanan masuk.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {orders.map((order) => {
            const action = nextActionMap[order.status];

            return (
              <div
                key={order.id}
                className="flex flex-col justify-between rounded-md border bg-white p-5"
                style={{ borderColor: "var(--line)" }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 border-b pb-3" style={{ borderColor: "var(--line)" }}>
                    <div>
                      <p className="font-display text-[15px] font-extrabold">{order.user.name}</p>
                      <p className="font-mono mt-0.5 text-[10.5px]" style={{ color: "var(--gray)" }}>
                        {new Date(order.createdAt).toLocaleDateString("id-ID", {
                          dateStyle: "long",
                        })}
                      </p>
                    </div>
                    <span
                      className="tag tag-ghost shrink-0"
                      style={{
                        paddingLeft: "12px",
                        background: order.status === "COMPLETED" ? "var(--moss)" : undefined,
                        color: order.status === "COMPLETED" ? "#fff" : undefined,
                        borderColor: order.status === "COMPLETED" ? "transparent" : undefined,
                      }}
                    >
                      {statusLabel[order.status] ?? order.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5">
                    {order.items.map((item) => (
                      <p key={item.id} className="text-[13.5px]">
                        <span className="font-medium">{item.variant.product.name}</span>
                        {item.variant.size && (
                          <span className="font-mono ml-1 text-[11.5px]" style={{ color: "var(--gray)" }}>
                            ({item.variant.size})
                          </span>
                        )}{" "}
                        <span className="font-mono text-[11.5px]" style={{ color: "var(--gray)" }}>
                          ×{item.qty}
                        </span>
                      </p>
                    ))}
                  </div>

                  <div
                    className="mt-3 rounded-sm border border-dashed p-3 text-[12.5px]"
                    style={{ borderColor: "var(--line)", background: "var(--paper)", color: "var(--gray)" }}
                  >
                    <p>
                      Kirim ke: <strong style={{ color: "var(--ink)" }}>{order.address.recipient}</strong>,{" "}
                      {order.address.fullAddress}, {order.address.city} {order.address.postalCode}
                    </p>
                    {order.courierName && (
                      <p className="font-mono mt-1 text-[11px]" style={{ color: "var(--stamp-blue)" }}>
                        Kurir: {order.courierName.toUpperCase()} - {order.courierService}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3"
                  style={{ borderColor: "var(--line)" }}
                >
                  <div>
                    <p className="font-mono text-[9.5px] uppercase" style={{ color: "var(--gray)" }}>
                      Total
                    </p>
                    <p className="font-mono text-[15px] font-bold">
                      Rp{order.totalPrice.toLocaleString("id-ID")}
                    </p>
                  </div>

                  {action && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, action.nextStatus)}
                      disabled={updatingId === order.id}
                      className="btn btn-primary py-2.5 px-4 text-[11.5px]"
                    >
                      {updatingId === order.id ? "Memproses..." : action.label}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
