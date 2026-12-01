// services/order.service.ts

import { prisma } from "@/lib/prisma";
import { getCartGroupedBySeller } from "./cart.service";
import { getEffectivePrice } from "@/lib/pricing";
import { createNotification } from "./notification.service";

type ShipmentSelection = {
  sellerId: string;
  courierName: string;
  courierService: string;
  shippingCost: number;
};

// Dipanggil saat user klik "Bayar Sekarang". Untuk setiap toko di cart yang
// sudah dipilih kurirnya, buat satu Order + OrderItems, kurangi stok, dan
// hapus item itu dari cart — semuanya dalam SATU transaksi database (atomik).
//
// ANTI DOUBLE-ORDER: item cart "diklaim" lebih dulu dengan deleteMany di awal
// transaksi. Kalau user klik dua kali / dua request masuk bersamaan, request
// kedua akan menunggu lock baris, lalu menghapus 0 baris (karena sudah
// diklaim request pertama) — dan langsung gagal, bukan bikin order ganda.
export async function createOrdersFromCart(
  userId: string,
  addressId: string,
  shipments: ShipmentSelection[],
  itemIds: string[]
) {
  if (!itemIds.length || new Set(itemIds).size !== itemIds.length) {
    throw new Error("Pilih barang yang ingin di-checkout");
  }

  // Alamat harus milik user ini (cegah pakai alamat orang lain)
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
    select: { id: true },
  });
  if (!address) throw new Error("Alamat tidak valid");

  const allGroups = await getCartGroupedBySeller(userId);
  const cartItemIds = new Set(allGroups.flatMap((group) => group.items.map((item) => item.id)));
  if (itemIds.some((itemId) => !cartItemIds.has(itemId))) {
    throw new Error("Keranjang berubah. Muat ulang halaman checkout.");
  }

  const selectedItemIds = new Set(itemIds);
  const groups = allGroups
    .map((group) => {
      const selectedItems = group.items.filter((item) => selectedItemIds.has(item.id));
      return {
        ...group,
        items: selectedItems,
        itemsTotal: selectedItems.reduce(
          (sum, item) =>
            sum +
            getEffectivePrice(
              item.variant.product.price,
              item.variant.product.discountPercent
            ) *
              item.qty,
          0
        ),
        totalWeight: selectedItems.reduce(
          (sum, item) => sum + item.variant.product.weight * item.qty,
          0
        ),
      };
    })
    .filter((group) => group.items.length > 0);

  const shipmentSellerIds = new Set(shipments.map((shipment) => shipment.sellerId));
  if (
    shipmentSellerIds.size !== shipments.length ||
    shipments.length !== groups.length ||
    groups.some((group) => !shipmentSellerIds.has(group.sellerId))
  ) {
    throw new Error("Data pengiriman tidak sesuai dengan barang yang dipilih");
  }

  const orders = await prisma.$transaction(async (tx) => {
    const createdOrders = [];

    for (const shipment of shipments) {
      const group = groups.find((g) => g.sellerId === shipment.sellerId);
      if (!group || group.items.length === 0) continue;

      // 1. KLAIM item cart dulu. Kalau jumlah yang terhapus tidak sama dengan
      //    yang kita baca, berarti ada request lain yang sudah memprosesnya.
      const claimed = await tx.cartItem.deleteMany({
        where: {
          id: { in: group.items.map((i) => i.id) },
          cart: { userId },
        },
      });
      if (claimed.count !== group.items.length) {
        throw new Error(
          "Keranjang sudah diproses atau berubah. Muat ulang halaman checkout."
        );
      }

      // 2. Kurangi stok dengan syarat stok masih cukup (atomik di database,
      //    bukan cek-lalu-update yang bisa balapan dengan pembeli lain).
      for (const item of group.items) {
        const updated = await tx.productVariant.updateMany({
          where: { id: item.productVariantId, stock: { gte: item.qty } },
          data: { stock: { decrement: item.qty } },
        });
        if (updated.count === 0) {
          throw new Error(
            `Stok "${item.variant.product.name}" tidak lagi mencukupi`
          );
        }
      }

      // 3. Buat order
      const totalPrice = group.itemsTotal + shipment.shippingCost;

      const order = await tx.order.create({
        data: {
          userId,
          sellerId: shipment.sellerId,
          addressId,
          itemsTotal: group.itemsTotal,
          shippingCost: shipment.shippingCost,
          totalPrice,
          courierName: shipment.courierName,
          courierService: shipment.courierService,
          items: {
            create: group.items.map((item) => ({
              productVariantId: item.productVariantId,
              qty: item.qty,
              priceAtOrder: getEffectivePrice(
                item.variant.product.price,
                item.variant.product.discountPercent
              ),
            })),
          },
        },
        include: { items: true },
      });

      createdOrders.push(order);
    }

    return createdOrders;
  });

  return orders;
}

export async function getOrderById(orderId: string, userId: string) {
  return prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      items: { include: { variant: { include: { product: true } } } },
      address: true,
      seller: { select: { storeName: true } },
      payment: true,
    },
  });
}

export async function getUserOrders(userId: string, statuses?: string[]) {
  return prisma.order.findMany({
    where: {
      userId,
      ...(statuses && { status: { in: statuses as never[] } }),
    },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: { include: { images: { where: { isPrimary: true }, take: 1 } } },
            },
          },
        },
      },
      seller: { select: { storeName: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

// Jumlah pesanan per status — untuk badge angka di tiap tab
export async function getUserOrderCounts(userId: string) {
  const groups = await prisma.order.groupBy({
    by: ["status"],
    where: { userId },
    _count: true,
  });
  const counts: Record<string, number> = {};
  for (const g of groups) counts[g.status] = g._count;
  return counts;
}

// ==================== SISI SELLER ====================

export async function getSellerOrders(sellerId: string) {
  return prisma.order.findMany({
    where: { sellerId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: { include: { images: { where: { isPrimary: true }, take: 1 } } },
            },
          },
        },
      },
      address: true,
      user: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

// Transisi status yang diizinkan — seller cuma bisa maju satu langkah,
// tidak bisa "loncat" status atau mundur. CANCELLED bisa terjadi dari
// mana saja SEBELUM SHIPPED (misal stok ternyata bermasalah).
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  PAID: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["COMPLETED"],
};

export async function updateOrderStatus(
  orderId: string,
  sellerId: string,
  newStatus: string
) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, sellerId },
  });
  if (!order) throw new Error("Pesanan tidak ditemukan");

  const allowedNext = ALLOWED_TRANSITIONS[order.status] ?? [];
  if (!allowedNext.includes(newStatus)) {
    throw new Error(
      `Tidak bisa ubah status dari ${order.status} ke ${newStatus}`
    );
  }

  const messages: Record<string, { title: string; body: string }> = {
    PROCESSING: { title: "Pesanan sedang dikemas", body: "Penjual sedang menyiapkan pesananmu." },
    SHIPPED: { title: "Pesanan dikirim", body: "Pesananmu sudah diserahkan ke kurir." },
    COMPLETED: { title: "Pesanan selesai", body: "Pesanan selesai. Jangan lupa beri ulasan!" },
    CANCELLED: { title: "Pesanan dibatalkan penjual", body: "Pesananmu dibatalkan oleh penjual." },
  };

  return prisma.$transaction(async (tx) => {
    // Update bersyarat: hanya jika status masih sama seperti yang kita baca.
    // Dua klik bersamaan → yang kedua dapat count 0 dan ditolak (stok tidak
    // dikembalikan dua kali, notifikasi tidak ganda).
    const moved = await tx.order.updateMany({
      where: { id: orderId, status: order.status },
      data: { status: newStatus as never },
    });
    if (moved.count === 0) {
      throw new Error("Status pesanan sudah berubah. Muat ulang halaman.");
    }
    const updated = await tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { items: true },
    });

    // Penjual membatalkan → stok dikembalikan
    if (newStatus === "CANCELLED") {
      for (const item of updated.items) {
        await tx.productVariant.update({
          where: { id: item.productVariantId },
          data: { stock: { increment: item.qty } },
        });
      }
    }

    const msg = messages[newStatus];
    if (msg) {
      await createNotification(tx, {
        userId: order.userId,
        ...msg,
        href: `/orders/${orderId}`,
      });
    }
    return updated;
  });
}

export async function getSellerStats(sellerId: string) {
  const [orderStats, bestSellingVariant] = await Promise.all([
    // Total pendapatan & jumlah pesanan — cuma hitung yang statusnya
    // sudah PAID ke atas (bukan yang masih PENDING/CANCELLED)
    prisma.order.aggregate({
      where: {
        sellerId,
        status: { in: ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"] },
      },
      _sum: { totalPrice: true },
      _count: true,
    }),
    prisma.orderItem.groupBy({
      by: ["productVariantId"],
      where: {
        order: {
          sellerId,
          status: { in: ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"] },
        },
      },
      _sum: { qty: true },
      orderBy: { _sum: { qty: "desc" } },
      take: 1,
    }),
  ]);

  let bestSellingProductName: string | null = null;
  if (bestSellingVariant.length > 0) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: bestSellingVariant[0].productVariantId },
      include: { product: { select: { name: true } } },
    });
    bestSellingProductName = variant?.product.name ?? null;
  }

  return {
    totalRevenue: orderStats._sum.totalPrice ?? 0,
    totalOrders: orderStats._count,
    bestSellingProductName,
    bestSellingQty: bestSellingVariant[0]?._sum.qty ?? 0,
  };
}