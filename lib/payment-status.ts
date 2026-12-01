// lib/payment-status.ts
//
// Satu-satunya tempat status pembayaran Midtrans diterjemahkan ke status
// Order kita. Dipakai oleh: webhook, tombol "Bayar", dan pembatalan.
//
// IDEMPOTEN: update hanya terjadi kalau order masih PENDING. Jadi kalau
// Midtrans mengirim notifikasi yang sama dua kali, atau webhook dan tombol
// "Bayar" sama-sama menyinkronkan status, hasilnya tetap satu kali saja
// (tidak ada stok yang dikembalikan dua kali, tidak ada notifikasi ganda).

import { prisma } from "@/lib/prisma";
import { snap } from "@/lib/midtrans";
import { createNotification } from "@/services/notification.service";

export type PaymentResult = "PAID" | "CANCELLED" | "PENDING";

export function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string
): PaymentResult {
  if (transactionStatus === "capture" || transactionStatus === "settlement") {
    return !fraudStatus || fraudStatus === "accept" ? "PAID" : "PENDING";
  }
  if (["cancel", "deny", "expire"].includes(transactionStatus)) {
    return "CANCELLED";
  }
  return "PENDING";
}

export function isMidtransNotFound(error: unknown): boolean {
  const e = error as { httpStatusCode?: unknown; ApiResponse?: { status_code?: unknown } };
  return String(e?.httpStatusCode ?? e?.ApiResponse?.status_code) === "404";
}

export async function applyPaymentResult(
  orderId: string,
  result: PaymentResult,
  transactionId?: string
) {
  if (result === "PENDING") return;

  await prisma.$transaction(async (tx) => {
    // Hanya pindah dari PENDING. Kalau sudah PAID/CANCELLED, count = 0 → berhenti.
    const moved = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING" },
      data: { status: result },
    });

    if (moved.count === 0) {
      const current = await tx.order.findUnique({
        where: { id: orderId },
        select: { status: true },
      });
      if (result === "PAID" && current?.status === "CANCELLED") {
        // Pembayaran masuk untuk pesanan yang sudah dibatalkan → perlu refund manual.
        console.warn(`[PAYMENT] Order ${orderId} dibayar setelah dibatalkan — refund manual diperlukan`);
      }
      return;
    }

    const order = await tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { items: true, seller: { select: { userId: true, storeName: true } } },
    });

    await tx.payment.upsert({
      where: { orderId },
      create: {
        orderId,
        method: "midtrans",
        status: result === "PAID" ? "SUCCESS" : "FAILED",
        transactionId,
        paidAt: result === "PAID" ? new Date() : null,
      },
      update: {
        status: result === "PAID" ? "SUCCESS" : "FAILED",
        transactionId,
        paidAt: result === "PAID" ? new Date() : null,
      },
    });

    if (result === "PAID") {
      await createNotification(tx, {
        userId: order.userId,
        title: "Pembayaran berhasil",
        body: `Pesanan dari ${order.seller.storeName} sudah dibayar dan menunggu dikemas.`,
        href: `/orders/${order.id}`,
      });
      await createNotification(tx, {
        userId: order.seller.userId,
        title: "Pesanan baru",
        body: "Ada pesanan baru yang sudah dibayar. Segera proses pesanan.",
        href: "/dashboard/orders",
      });
    } else {
      // Dibatalkan/kedaluwarsa: kembalikan stok yang dikurangi saat checkout.
      for (const item of order.items) {
        await tx.productVariant.update({
          where: { id: item.productVariantId },
          data: { stock: { increment: item.qty } },
        });
      }
      await createNotification(tx, {
        userId: order.userId,
        title: "Pesanan dibatalkan",
        body: `Pesanan dari ${order.seller.storeName} dibatalkan atau kedaluwarsa.`,
        href: `/orders/${order.id}`,
      });
    }
  });
}

// Tanya langsung ke Midtrans status transaksi order ini, lalu sinkronkan.
// Berguna kalau webhook telat/tidak sampai (misal saat development di localhost).
// Return "PENDING" juga untuk transaksi yang belum pernah dipilih metodenya
// (Midtrans membalas 404) atau kalau Midtrans sedang tidak bisa dihubungi.
export async function syncOrderWithMidtrans(orderId: string): Promise<PaymentResult> {
  try {
    const status = await snap.transaction.status(orderId);
    const result = mapMidtransStatus(status.transaction_status, status.fraud_status);
    await applyPaymentResult(orderId, result, status.transaction_id);
    return result;
  } catch (error) {
    if (!isMidtransNotFound(error)) {
      console.error("syncOrderWithMidtrans gagal:", error);
    }
    return "PENDING";
  }
}