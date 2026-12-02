// app/(shop)/products/[slug]/page.tsx

import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import {
  getProductBySlug,
  getRelatedProducts,
  getStoreProducts,
} from "@/services/product.service";
import {
  trackProductView,
  getFrequentlyBoughtTogether,
} from "@/services/recommendation.service";
import { ProductGallery } from "@/components/product/ProductGallery";
import { VariantSelector } from "@/components/product/VariantSelector";
import { ProductCard } from "@/components/product/ProductCard";
import { StoreSection } from "@/components/product/StoreSection";
import { getEffectivePrice, hasActiveDiscount } from "@/lib/pricing";
import { isProductWishlisted } from "@/services/wishlist.service";
import { ChevronRight, ShieldCheck, Star, Truck } from "lucide-react";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Catat riwayat lihat HANYA kalau user sedang login — pengunjung anonim
  // dilewati saja, tidak dianggap error.
  const session = await auth();
  if (session?.user) {
    await trackProductView(session.user.id, product.id);
  }

  const [relatedProducts, storeProducts, boughtTogether, initialWishlisted] =
    await Promise.all([
      getRelatedProducts(product.categoryId, product.id),
      getStoreProducts(product.sellerId, product.id),
      getFrequentlyBoughtTogether(product.id),
      session?.user
        ? isProductWishlisted(session.user.id, product.id)
        : Promise.resolve(false),
    ]);

  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) /
        product.reviews.length
      : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      {/* Breadcrumb */}
      <nav
        className="font-mono mb-6 flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-wider"
        style={{ color: "var(--gray)" }}
        aria-label="Breadcrumb"
      >
        <Link href="/" className="hover:underline">
          Beranda
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/products" className="hover:underline">
          Katalog
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/products?category=${product.category.slug}`} className="hover:underline">
          {product.category.name}
        </Link>
        <ChevronRight className="h-3 w-3 hidden sm:inline" />
        <span className="hidden truncate max-w-xs sm:inline" style={{ color: "var(--ink)" }}>
          {product.name}
        </span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <ProductGallery images={product.images} productName={product.name} />

        <div
          className="rounded-md border p-4 sm:p-6 md:sticky md:top-24 md:self-start lg:p-7"
          style={{ background: "var(--paper)", borderColor: "var(--line)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href={`/products?category=${product.category.slug}`}
              className="tag tag-ghost"
            >
              {product.category.name}
            </Link>

            {avgRating && (
              <div className="font-mono flex items-center gap-1.5 text-[11.5px] font-semibold">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                <span>{avgRating.toFixed(1)}</span>
                <span style={{ color: "var(--gray)" }}>({product.reviews.length} ulasan)</span>
              </div>
            )}
          </div>

          <h1 className="font-display mt-3 text-[24px] font-black leading-[1.12] tracking-tight lg:text-[28px]">
            {product.name}
          </h1>

          {product.brand && (
            <p className="font-mono mt-1.5 text-[11px] uppercase tracking-widest" style={{ color: "var(--gray)" }}>
              Brand: {product.brand}
            </p>
          )}

          {hasActiveDiscount(product.discountPercent) ? (
            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span
                className="font-mono text-2xl font-bold lg:text-[28px]"
                style={{ color: "var(--stamp-red)" }}
              >
                Rp{getEffectivePrice(product.price, product.discountPercent).toLocaleString("id-ID")}
              </span>
              <span className="font-mono text-sm line-through" style={{ color: "var(--gray)" }}>
                Rp{product.price.toLocaleString("id-ID")}
              </span>
              <span className="stamp">-{product.discountPercent}%</span>
            </div>
          ) : (
            <p className="font-mono mt-5 text-2xl font-bold lg:text-[28px]">
              Rp{product.price.toLocaleString("id-ID")}
            </p>
          )}

          <hr className="divider-dash my-5" />

          <div>
            <p
              className="font-mono mb-2 text-[10px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: "var(--gray)" }}
            >
              Deskripsi Produk
            </p>
            <p className="whitespace-pre-line text-[13.5px] leading-relaxed" style={{ color: "var(--ink)" }}>
              {product.description}
            </p>
          </div>

          <hr className="divider-dash my-5" />

          <VariantSelector
            variants={product.variants}
            productId={product.id}
            initialWishlisted={initialWishlisted}
          />

          <div
            className="mt-6 grid grid-cols-2 gap-3 rounded-sm border border-dashed p-3 text-[11.5px]"
            style={{ borderColor: "var(--line)", background: "var(--canvas)", color: "var(--gray)" }}
          >
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0" style={{ color: "var(--stamp-blue)" }} />
              <span>Cek ongkir real-time saat checkout</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: "var(--moss)" }} />
              <span>Pembayaran aman Midtrans</span>
            </div>
          </div>
        </div>
      </div>

      {/* ---- Section Toko ---- */}
      <StoreSection
        sellerId={product.sellerId}
        storeName={product.seller.storeName}
        storeLogo={product.seller.storeLogo}
        products={storeProducts}
        productId={product.id}
      />

      {/* ---- Ulasan ---- */}
      {product.reviews.length > 0 && (
        <section className="mt-12">
          <div className="section-title mb-5">
            <span>Ulasan Pembeli</span>
            <span className="font-mono text-[11px] font-normal" style={{ color: "var(--gray)" }}>
              {product.reviews.length} ulasan
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {product.reviews.map((review) => (
              <div
                key={review.id}
                className="rounded-md border p-4"
                style={{ background: "var(--paper)", borderColor: "var(--line)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13.5px] font-semibold">{review.user.name}</p>
                  <div className="flex items-center gap-0.5" aria-label={`Rating ${review.rating} dari 5`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < review.rating ? "fill-amber-500 text-amber-500" : "text-black/15"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {review.comment && (
                  <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--gray)" }}>
                    {review.comment}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---- Sering Dibeli Bersama ---- */}
      {boughtTogether.length > 0 && (
        <section className="mt-12">
          <div className="section-title mb-5">
            <span>Sering Dibeli Bersama</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {boughtTogether.map((related) => (
              <ProductCard
                key={related.id}
                slug={related.slug}
                name={related.name}
                price={related.price}
                discountPercent={related.discountPercent}
                createdAt={related.createdAt}
                imageUrl={related.images[0]?.url}
              />
            ))}
          </div>
        </section>
      )}

      {/* ---- Rekomendasi ---- */}
      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <div className="section-title mb-5">
            <span>Produk Serupa</span>
            <Link href={`/products?category=${product.category.slug}`} className="see-all">
              Lihat Kategori →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard
                key={related.id}
                slug={related.slug}
                name={related.name}
                price={related.price}
                discountPercent={related.discountPercent}
                createdAt={related.createdAt}
                imageUrl={related.images[0]?.url}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
