import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const where =
    session.user.role === "SELLER" && session.user.sellerId
      ? { sellerId: session.user.sellerId }
      : { buyerId: session.user.id };

  const conversations = await prisma.chatConversation.findMany({
    where,
    include: {
      buyer: { select: { id: true, name: true, avatar: true } },
      seller: { select: { id: true, storeName: true, storeLogo: true } },
      product: { select: { id: true, name: true, slug: true, images: { take: 1, select: { url: true } } } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { id: true, body: true, senderId: true, readAt: true, createdAt: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const unread = await prisma.chatMessage.count({
    where:
      session.user.role === "SELLER" && session.user.sellerId
        ? {
            readAt: null,
            senderId: { not: session.user.id },
            conversation: { sellerId: session.user.sellerId },
          }
        : {
            readAt: null,
            senderId: { not: session.user.id },
            conversation: { buyerId: session.user.id },
          },
  });

  return NextResponse.json({ conversations, unread });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
  }
  if (session.user.role !== "BUYER") {
    return NextResponse.json({ error: "Hanya pembeli yang dapat memulai percakapan" }, { status: 403 });
  }

  const body = await request.json().catch(() => null) as { sellerId?: string; productId?: string } | null;
  if (!body?.sellerId) {
    return NextResponse.json({ error: "Toko tidak valid" }, { status: 400 });
  }

  const seller = await prisma.seller.findUnique({ where: { id: body.sellerId } });
  if (!seller) {
    return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });
  }

  let productId: string | null = null;
  if (body.productId) {
    const product = await prisma.product.findFirst({
      where: { id: body.productId, sellerId: seller.id },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Produk tidak valid" }, { status: 400 });
    }
    productId = product.id;
  }

  const conversation = await prisma.chatConversation.upsert({
    where: { buyerId_sellerId: { buyerId: session.user.id, sellerId: seller.id } },
    update: productId ? { productId } : {},
    create: { buyerId: session.user.id, sellerId: seller.id, productId },
  });

  return NextResponse.json(conversation);
}
