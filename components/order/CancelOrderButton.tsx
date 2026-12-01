// components/order/CancelOrderButton.tsx
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const busy = useRef(false);

  async function handleCancel() {
    if (busy.current) return;
    if (!confirm("Batalkan pesanan ini? Stok akan dikembalikan.")) return;

    busy.current = true;
    setLoading(true);
    setMessage(null);

    const res = await fetch(`/api/orders/${orderId}/cancel`, { method: "POST" });
    const data = await res.json();

    busy.current = false;
    setLoading(false);

    if (!res.ok) {
      setMessage(data.error ?? "Gagal membatalkan pesanan");
      return;
    }
    router.refresh();
  }

  return (
    <>
      <button onClick={handleCancel} disabled={loading} className="btn btn-outline">
        {loading ? "Membatalkan..." : "Batalkan"}
      </button>
      {message && (
        <p className="mt-1 text-[11.5px]" style={{ color: "var(--stamp-red)" }}>
          {message}
        </p>
      )}
    </>
  );
}