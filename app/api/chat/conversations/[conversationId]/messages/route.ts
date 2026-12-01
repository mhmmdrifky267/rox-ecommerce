import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function canAccess(conversationId: string, userId: string, sellerId: string | null) {
  return prisma.chatConversation.findFirst({
    where: {
      id: conversationId,
      OR: [{ buyerId: userId }, ...(sellerId ? [{ sellerId }] : [])],
    },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const { conversationId } = await params;
  const conversation = await canAccess(conversationId, session.user.id, session.user.sellerId);
  if (!conversation) {
    return NextResponse.json({ error: "Percakapan tidak ditemukan" }, { status: 404 });
  }

  await prisma.chatMessage.updateMany({
    where: {
      conversationId,
      senderId: { not: session.user.id },
      readAt: null,
    },
    data: { readAt: new Date() },
  });

  const messages = await prisma.chatMessage.findMany({
    where: { conversationId },
    include: { sender: { select: { id: true, name: true, avatar: true } } },
    orderBy: { createdAt: "asc" },
  });

  const detail = await prisma.chatConversation.findUnique({
    where: { id: conversationId },
    include: {
      buyer: { select: { id: true, name: true, avatar: true } },
      seller: { select: { id: true, storeName: true, storeLogo: true } },
      product: { select: { id: true, name: true, slug: true, images: { take: 1, select: { url: true } } } },
    },
  });

  return NextResponse.json({ conversation: detail, messages });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const { conversationId } = await params;
  const conversation = await canAccess(conversationId, session.user.id, session.user.sellerId);
  if (!conversation) {
    return NextResponse.json({ error: "Percakapan tidak ditemukan" }, { status: 404 });
  }

  const body = await request.json().catch(() => null) as { body?: string } | null;
  const text = body?.body?.trim();
  if (!text) {
    return NextResponse.json({ error: "Pesan tidak boleh kosong" }, { status: 400 });
  }
  if (text.length > 2000) {
    return NextResponse.json({ error: "Pesan maksimal 2000 karakter" }, { status: 400 });
  }

  const message = await prisma.chatMessage.create({
    data: { conversationId, senderId: session.user.id, body: text },
    include: { sender: { select: { id: true, name: true, avatar: true } } },
  });
  await prisma.chatConversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  return NextResponse.json(message, { status: 201 });
}
