// app/api/payment/retry/route.ts
//
// Dipakai tombol "Bayar" untuk pesanan yang belum dibayar.
// TIDAK membuat transaksi baru — memakai ulang Snap token yang sama dari
// checkout. Satu pesanan = satu transaksi Midtrans, jadi tidak mungkin
// terbayar dua kali.

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { syncOrderWithMidtrans } from "@/lib/payment-status";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const { orderId } = await request.json();
  if (!orderId) {
    return NextResponse.json({ error: "orderId wajib diisi" }, { status: 400 });
  }

  // Pesanan harus milik user yang login
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id },
    include: { payment: { select: { snapToken: true } } },
  });
  if (!order) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  }

  // Sudah bukan PENDING (sudah dibayar/dibatalkan/diproses) → jangan buka pembayaran
  if (order.status !== "PENDING") {
    return NextResponse.json({ status: order.status });
  }

  // Cek dulu ke Midtrans: mungkin SUDAH dibayar tapi webhook belum sampai,
  // atau sudah kedaluwarsa. Ini yang mencegah bayar dua kali.
  const synced = await syncOrderWithMidtrans(order.id);
  if (synced !== "PENDING") {
    return NextResponse.json({ status: synced });
  }

  const snapToken = order.payment?.snapToken;
  if (!snapToken) {
    return NextResponse.json(
      {
        error:
          "Token pembayaran pesanan ini tidak tersimpan (pesanan dibuat sebelum fitur ini ada). Batalkan pesanan lalu pesan ulang.",
      },
      { status: 409 }
    );
  }

  return NextResponse.json({ status: "PENDING", snapToken });
}