// app/api/orders/[id]/cancel/route.ts
//
// Pembeli membatalkan pesanan yang BELUM dibayar.

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { snap } from "@/lib/midtrans";
import {
  applyPaymentResult,
  isMidtransNotFound,
  syncOrderWithMidtrans,
} from "@/lib/payment-status";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!order) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  }
  if (order.status !== "PENDING") {
    return NextResponse.json(
      { error: "Hanya pesanan yang belum dibayar yang bisa dibatalkan" },
      { status: 409 }
    );
  }

  // Jangan batalkan kalau ternyata sudah dibayar (webhook mungkin telat)
  const synced = await syncOrderWithMidtrans(order.id);
  if (synced === "PAID") {
    return NextResponse.json(
      { error: "Pembayaran sudah diterima, pesanan tidak bisa dibatalkan" },
      { status: 409 }
    );
  }
  if (synced === "CANCELLED") {
    return NextResponse.json({ status: "CANCELLED" });
  }

  // Batalkan juga di Midtrans supaya token lama tidak bisa dipakai membayar.
  // 404 = transaksi belum pernah dibuat di Midtrans → aman dilewati.
  try {
    await snap.transaction.cancel(order.id);
  } catch (error) {
    if (!isMidtransNotFound(error)) {
      console.error("Gagal membatalkan di Midtrans:", error);
      return NextResponse.json(
        { error: "Gagal membatalkan pesanan. Coba lagi sebentar." },
        { status: 502 }
      );
    }
  }

  await applyPaymentResult(order.id, "CANCELLED");
  return NextResponse.json({ status: "CANCELLED" });
}