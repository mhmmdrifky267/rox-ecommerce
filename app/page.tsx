// app/page.tsx
//
// Susunan section (dari yang paling "menarik perhatian" ke yang paling umum):
// 1. Hero
// 2. Promo — 10 produk diskon terbesar, identitas visual beda (aksen gelap+merah)
// 3. "Rekomendasi Untukmu" — personal, baca histori lihat (kategori+brand)
// 4. "Dilihat Terakhir" — literal histori lihat user
// 5. "Recommendation for You" — fallback yang selalu ada buat semua orang

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  getRecentlyViewed,
  getPopularProducts,
  getPersonalizedRecommendations,
} from "@/services/recommendation.service";
import { getPromoProducts } from "@/services/product.service";
import { ProductCard } from "@/components/product/ProductCard";
import { PromoSection } from "@/components/product/PromoSection";
import { Navbar } from "@/components/layout/Navbar";
import Link from "next/link";
import { Footprints, Lightbulb, Shirt, ShoppingBag, Sparkles, Tag } from "lucide-react";

export default async function HomePage() {
  const session = await auth();
  const userId = session?.user?.id ?? null;

  const [recentlyViewed, popularProducts, categories, promoProducts, personalized] =
    await Promise.all([
      userId ? getRecentlyViewed(userId) : Promise.resolve([]),
      getPopularProducts(),
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      getPromoProducts(10),
      userId
        ? getPersonalizedRecommendations(userId)
        : Promise.resolve({ products: [], basisLabel: null }),
    ]);

  return (
    <>
    <Navbar />
    <main className="pb-20 md:pb-0">
    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-8 sm:py-10">
      {/* ---- Mobile sale banner: konsep editorial R.O.X. ---- */}
      <div
        className="relative mb-5 overflow-hidden rounded-sm px-4 py-7 sm:hidden"
        style={{ background: "var(--paper)", border: "1px solid var(--line)", minHeight: "210px" }}
      >
        <span className="absolute -left-3 top-5 -rotate-12 border-2 px-3 py-1 text-[13px] font-black"
          style={{ color: "var(--stamp-red)", borderColor: "var(--stamp-red)" }}>SOLD</span>
        <span className="absolute -right-3 top-2 rotate-12 border-2 px-3 py-1 text-[13px] font-black"
          style={{ color: "var(--stamp-blue)", borderColor: "var(--stamp-blue)" }}>STAMP</span>
        <span className="absolute -left-5 bottom-6 -rotate-12 border-2 px-3 py-1 text-[12px] font-black"
          style={{ color: "var(--stamp-blue)", borderColor: "var(--stamp-blue)" }}>STAMP</span>
        <span className="absolute -right-5 bottom-5 rotate-12 border-2 px-3 py-1 text-[12px] font-black"
          style={{ color: "var(--stamp-red)", borderColor: "var(--stamp-red)" }}>ONLY</span>
        <div className="relative z-10 mx-auto max-w-[260px] text-center">
          <p className="font-display text-[36px] font-black leading-[0.86] tracking-tight">
            FASHION
            <br />
            BIG SALE
          </p>
          <p className="mt-3 text-[15px]">Diskon s.d. 70%</p>
          <Link
            href="/products?promo=1"
            className="mt-4 inline-flex rounded-full px-5 py-2 text-[12px] font-semibold text-white"
            style={{ background: "var(--ink)" }}
          >
            Lihat Lainnya
          </Link>
        </div>
      </div>

      {/* ---- Hero: latar ink, tekstur grid halus, registration marks di sudut
             (motif customs/manifest), stamp + headline + CTA + ringkasan cepat ---- */}
      <div
        className="relative mb-10 hidden overflow-hidden rounded-md px-6 py-10 sm:block sm:px-10 sm:py-14"
        style={{ background: "var(--ink)", color: "var(--paper)" }}
      >
        {/* corner registration marks — signature motif R.O.X. */}
        <span className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-white/25 sm:h-4 sm:w-4" />
        <span className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-white/25 sm:h-4 sm:w-4" />
        <span className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/25 sm:h-4 sm:w-4" />
        <span className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-white/25 sm:h-4 sm:w-4" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="relative flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-lg">
            <div className="mb-4 flex items-center gap-3">
              <span
                className="stamp"
                style={{ color: "#fff", borderColor: "#fff", background: "transparent" }}
              >
                Musim Baru
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">
                Edisi 004 · Akhir Tahun
              </span>
            </div>
            <p className="font-display text-[32px] font-black leading-[1.05] tracking-tight sm:text-[46px]">
              Koleksi Akhir Tahun,
              <br />
              Untuk Setiap Gaya.
            </p>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-white/60">
              Kurasi terbaru dari ratusan penjual terpercaya — dikirim dengan manifest
              yang jelas, tanpa drama.
            </p>
            <Link
              href="/products"
              className="tag mt-6 inline-flex text-[12px]"
              style={{ background: "var(--stamp-red)" }}
            >
              Belanja Sekarang →
            </Link>
          </div>

          <dl className="grid grid-cols-3 gap-4 border-t border-white/15 pt-5 sm:w-64 sm:border-t-0 sm:border-l sm:pl-8 sm:pt-0">
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-widest text-white/45">
                Kategori
              </dt>
              <dd className="font-display mt-1 text-lg font-extrabold">{categories.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-widest text-white/45">
                Promo
              </dt>
              <dd className="font-display mt-1 text-lg font-extrabold">{promoProducts.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-widest text-white/45">
                Untukmu
              </dt>
              <dd className="font-display mt-1 text-lg font-extrabold">{popularProducts.length}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* ---- Kategori cepat ---- */}
      <div className="scroll-rail mb-7 flex gap-4 overflow-x-auto pb-1 sm:hidden">
        {categories.slice(0, 6).map((category, index) => {
          const Icon = [Shirt, Footprints, ShoppingBag, Lightbulb, Tag, Sparkles][index % 6];
          return (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="flex w-16 shrink-0 flex-col items-center gap-2 text-center text-[11px]"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full border"
                style={{ background: "#fff", borderColor: "var(--line)" }}>
                <Icon className="h-6 w-6" strokeWidth={1.7} />
              </span>
              <span className="line-clamp-1">{category.name}</span>
            </Link>
          );
        })}
      </div>
      <div className="scroll-rail mb-10 hidden gap-2 overflow-x-auto pb-1 sm:flex sm:flex-wrap sm:overflow-visible">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/products?category=${category.slug}`}
            className="tag tag-ghost whitespace-nowrap"
          >
            {category.name}
          </Link>
        ))}
      </div>

      {/* ---- Promo ---- */}
      <PromoSection products={promoProducts} />

      {/* ---- Rekomendasi Untukmu (personal, baca kategori+brand yang sering dilihat) ---- */}
      {personalized.products.length > 0 && (
        <section className="mb-10">
          <div className="section-title mb-1">
            <span>Rekomendasi Untukmu</span>
            <Link href="/products" className="see-all">
              Lihat Semua
            </Link>
          </div>
          {personalized.basisLabel && (
            <p className="font-mono mb-4 text-[10.5px]" style={{ color: "var(--gray)" }}>
              {personalized.basisLabel}
            </p>
          )}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {personalized.products.map((product) => (
              <ProductCard
                key={product.id}
                slug={product.slug}
                name={product.name}
                price={product.price}
                discountPercent={product.discountPercent}
                createdAt={product.createdAt}
                imageUrl={product.images[0]?.url}
                storeName={product.seller.storeName}
              />
            ))}
          </div>
        </section>
      )}

      {/* ---- Dilihat terakhir (hanya untuk user login yang punya histori) ---- */}
      {recentlyViewed.length > 0 && (
        <section className="mb-10">
          <div className="section-title mb-4">
            <span>Dilihat Terakhir</span>
            <Link href="/products" className="see-all">
              Lihat Semua
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {recentlyViewed.map((product) => (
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
        </section>
      )}

      {/* ---- Recommendation for You ---- */}
      <section>
        <div className="section-title mb-4">
          <span>Recommendation for You</span>
          <Link href="/products" className="see-all">
            Lihat Semua
          </Link>
        </div>
        {popularProducts.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--gray)" }}>
            Belum ada produk.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {popularProducts.map((product) => (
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
      </section>
    </div>
    </main>
    </>
  );
}