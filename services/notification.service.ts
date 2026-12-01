// services/notification.service.ts

import { prisma } from "@/lib/prisma";

// Bisa dipanggil dengan `prisma` biasa ATAU `tx` di dalam $transaction,
// supaya notifikasi ikut batal kalau transaksinya batal.
type Db = Pick<typeof prisma, "notification">;

export async function createNotification(
  db: Db,
  data: { userId: string; title: string; body: string; href?: string }
) {
  return db.notification.create({ data });
}

export async function getNotifications(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function getUnreadCount(userId: string) {
  return prisma.notification.count({ where: { userId, isRead: false } });
}

export async function markAllRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}