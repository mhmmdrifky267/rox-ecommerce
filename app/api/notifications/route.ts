// app/api/notifications/route.ts

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getUnreadCount, markAllRead } from "@/services/notification.service";

// Jumlah notifikasi belum dibaca — dipakai badge lonceng di navbar
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ unread: 0 });
  }
  const unread = await getUnreadCount(session.user.id);
  return NextResponse.json({ unread });
}

// Tandai semua sudah dibaca
export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }
  await markAllRead(session.user.id);
  return NextResponse.json({ ok: true });
}