// app/(shop)/wishlist/page.tsx

import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { getWishlist } from "@/services/wishlist.service";
import { ProductCard } from "@/components/product/ProductCard";

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const wishlist = await getWishlist(session.user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="section-title mb-6">
        <div className="flex items-baseline gap-3">
          <span>Wishlist Saya</span>
          <span className="font-mono text-[11px] font-normal" style={{ color: "var(--gray)" }}>
            {wishlist.length} item
          </span>
        </div>
        <Link href="/products" className="see-all">
          Jelajahi Katalog →
        </Link>
      </div>

      {wishlist.length === 0 ? (
        <div
          className="flex flex-col items-center gap-3 rounded-sm py-16 text-center"
          style={{ border: "1px dashed var(--line)", background: "var(--paper)" }}
        >
          <span className="stamp">Kosong</span>
          <p className="text-[13.5px]" style={{ color: "var(--gray)" }}>
            Belum ada produk di wishlist kamu.
          </p>
          <Link href="/products" className="btn btn-outline mt-1">
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {wishlist.map((item) => (
            <ProductCard
              key={item.id}
              slug={item.product.slug}
              name={item.product.name}
              price={item.product.price}
              discountPercent={item.product.discountPercent}
              createdAt={item.product.createdAt}
              imageUrl={item.product.images[0]?.url}
              storeName={item.product.seller.storeName}
            />
          ))}
        </div>
      )}
    </div>
  );
}
