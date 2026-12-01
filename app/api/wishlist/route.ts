import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { toggleWishlist } from "@/services/wishlist.service";

const wishlistSchema = z.object({
  productId: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  }

  const parsed = wishlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  }

  const result = await toggleWishlist(session.user.id, parsed.data.productId);
  return NextResponse.json(result);
}
