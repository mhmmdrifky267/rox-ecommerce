// app/api/checkout/summary/route.ts

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getCartGroupedBySeller } from "@/services/cart.service";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const itemIds = searchParams.has("items")
    ? searchParams.get("items")?.split(",").filter(Boolean) ?? []
    : undefined;
  const groups = await getCartGroupedBySeller(session.user.id, itemIds);
  return NextResponse.json(groups);
}