// components/order/PayOrderButton.tsx
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";

export function PayOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Pengaman klik ganda: ref berubah SEKETIKA (state baru berubah setelah
  // render), jadi dua klik cepat tidak bisa lolos sama-sama.
  const busy = useRef(false);

  function release() {
    busy.current = false;
    setLoading(false);
  }

  async function callRetry() {
    const res = await fetch("/api/payment/retry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const data = await res.json();
    return { ok: res.ok, data };
  }

  async function handlePay() {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setMessage(null);

    try {
      const { ok, data } = await callRetry();

      if (!ok) {
        setMessage(data.error ?? "Gagal membuka pembayaran");
        release();
        return;
      }

      // Server bilang statusnya sudah berubah (sudah dibayar / kedaluwarsa)
      if (data.status !== "PENDING") {
        router.refresh();
        release();
        return;
      }

      if (!window.snap) {
        setMessage("Sistem pembayaran belum siap, coba lagi sebentar.");
        release();
        return;
      }

      // Callback Midtrans bisa terpanggil lebih dari sekali → proses SEKALI saja
      let finished = false;
      const finish = async () => {
        if (finished) return;
        finished = true;
        await callRetry(); // sinkronkan status dari Midtrans (tidak butuh webhook)
        router.refresh();
        release();
      };

      window.snap.pay(data.snapToken, {
        onSuccess: finish,
        onPending: finish,
        onError: () => {
          setMessage("Pembayaran gagal. Coba lagi.");
          finished = true;
          release();
        },
        onClose: finish,
      });
    } catch {
      setMessage("Terjadi kesalahan. Coba lagi.");
      release();
    }
  }

  return (
    <>
      <Script
        id="midtrans-snap"
        src="https://app.sandbox.midtrans.com/snap/snap.js"
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
        strategy="lazyOnload"
      />
      <button onClick={handlePay} disabled={loading} className="btn btn-primary">
        {loading ? "Memproses..." : "Bayar"}
      </button>
      {message && (
        <p className="mt-1 text-[11.5px]" style={{ color: "var(--stamp-red)" }}>
          {message}
        </p>
      )}
    </>
  );
}