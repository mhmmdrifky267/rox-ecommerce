// app/(shop)/store/[sellerId]/page.tsx

import { notFound } from "next/navigation";
import {
  getSellerProfile,
  getStoreProducts,
} from "@/services/product.service";
import { ProductCard } from "@/components/product/ProductCard";
import { ChatStartButton } from "@/components/chat/ChatStartButton";

export default async function StorePage({
  params,
}: {
  params: Promise<{ sellerId: string }>;
}) {
  const { sellerId } = await params;

  const [seller, products] = await Promise.all([
    getSellerProfile(sellerId),
    getStoreProducts(sellerId),
  ]);

  if (!seller) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      {/* Header profil toko */}
      <section
        className="mb-8 flex flex-wrap items-center gap-5 rounded-md border p-5 sm:p-6"
        style={{ background: "var(--paper)", borderColor: "var(--line)" }}
      >
        <div
          className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-white"
          style={{ borderColor: "var(--line)" }}
        >
          {seller.storeLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={seller.storeLogo}
              alt={seller.storeName}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-display text-2xl font-black" style={{ color: "var(--stamp-blue)" }}>
              {seller.storeName.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-black tracking-tight">{seller.storeName}</h1>
            <span className="tag tag-blue">{seller._count.products} Produk</span>
          </div>
          {seller.description && (
            <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed" style={{ color: "var(--gray)" }}>
              {seller.description}
            </p>
          )}
        </div>
        <ChatStartButton
          sellerId={sellerId}
          className="btn btn-primary flex items-center gap-2 px-5 py-2.5 text-[12px]"
        />
      </section>

      <div className="section-title mb-5">
        <span>Etalase Toko</span>
      </div>

      {/* Daftar produk toko */}
      {products.length === 0 ? (
        <div
          className="flex flex-col items-center gap-3 rounded-sm py-16 text-center"
          style={{ border: "1px dashed var(--line)", background: "var(--paper)" }}
        >
          <span className="stamp">Kosong</span>
          <p className="text-[13.5px]" style={{ color: "var(--gray)" }}>
            Toko ini belum memiliki produk aktif.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              slug={product.slug}
              name={product.name}
              price={product.price}
              discountPercent={product.discountPercent}
              createdAt={product.createdAt}
              imageUrl={product.images[0]?.url}
            />
          ))}
        </div>
      )}
    </div>
  );
}
