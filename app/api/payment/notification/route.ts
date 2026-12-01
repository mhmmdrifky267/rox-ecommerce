// app/api/payment/notification/route.ts
//
// Dipanggil oleh SERVER Midtrans setiap status pembayaran berubah.
// Daftarkan URL ini di dashboard Midtrans (Payment Notification URL).
// Saat development di localhost, butuh tunnel (ngrok) agar bisa dijangkau.

import { NextResponse } from "next/server";
import { snap } from "@/lib/midtrans";
import { mapMidtransStatus, applyPaymentResult } from "@/lib/payment-status";

export async function POST(request: Request) {
  const body = await request.json();

  try {
    // notification() memverifikasi ke Midtrans, jadi payload palsu ditolak.
    const status = await snap.transaction.notification(body);

    const result = mapMidtransStatus(status.transaction_status, status.fraud_status);
    // Idempoten: aman kalau Midtrans mengirim notifikasi yang sama berulang kali.
    await applyPaymentResult(status.order_id, result, status.transaction_id);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Midtrans notification error:", error);
    return NextResponse.json({ error: "Gagal memproses notifikasi" }, { status: 500 });
  }
}