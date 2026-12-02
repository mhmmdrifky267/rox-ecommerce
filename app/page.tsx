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
import { Footer } from "@/components/layout/Footer";
import { getEffectivePrice } from "@/lib/pricing";
import Link from "next/link";
import {
  ArrowUpRight,
  Footprints,
  Lightbulb,
  Shirt,
  ShoppingBag,
  Sparkles,
  Tag,
} from "lucide-react";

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

  const heroSpotlight = (promoProducts.length > 0 ? promoProducts : popularProducts).slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          {/* ---- Mobile sale banner: konsep editorial R.O.X. ---- */}
          <div
            className="relative mb-5 overflow-hidden rounded-sm px-4 py-7 sm:hidden"
            style={{ background: "var(--paper)", border: "1px solid var(--line)", minHeight: "210px" }}
          >
            <span
              className="absolute -left-3 top-5 -rotate-12 border-2 px-3 py-1 text-[13px] font-black"
              style={{ color: "var(--stamp-red)", borderColor: "var(--stamp-red)" }}
            >
              SOLD
            </span>
            <span
              className="absolute -right-3 top-2 rotate-12 border-2 px-3 py-1 text-[13px] font-black"
              style={{ color: "var(--stamp-blue)", borderColor: "var(--stamp-blue)" }}
            >
              STAMP
            </span>
            <span
              className="absolute -left-5 bottom-6 -rotate-12 border-2 px-3 py-1 text-[12px] font-black"
              style={{ color: "var(--stamp-blue)", borderColor: "var(--stamp-blue)" }}
            >
              STAMP
            </span>
            <span
              className="absolute -right-5 bottom-5 rotate-12 border-2 px-3 py-1 text-[12px] font-black"
              style={{ color: "var(--stamp-red)", borderColor: "var(--stamp-red)" }}
            >
              ONLY
            </span>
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

          {/* ---- Hero Desktop & Tablet: editorial manifest ---- */}
          <section
            className="relative mb-6 hidden overflow-hidden rounded-md px-6 py-8 sm:block md:mb-8 md:px-9 md:py-10 lg:px-12 lg:py-12"
            style={{ background: "var(--ink)", color: "var(--paper)" }}
          >
            {/* corner registration marks — signature motif R.O.X. */}
            <span className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 border-l border-t border-white/25" />
            <span className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 border-r border-t border-white/25" />
            <span className="pointer-events-none absolute bottom-3.5 left-3.5 h-4 w-4 border-b border-l border-white/25" />
            <span className="pointer-events-none absolute bottom-3.5 right-3.5 h-4 w-4 border-b border-r border-white/25" />
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
                backgroundSize: "28px 28px",
              }}
            />

            <div className="relative grid gap-8 md:grid-cols-[1.15fr_0.85fr] md:items-end lg:grid-cols-[1.25fr_0.75fr] lg:gap-12">
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <span
                    className="stamp"
                    style={{ color: "#fff", borderColor: "#fff", background: "transparent" }}
                  >
                    Musim Baru
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">
                    Edisi 004 · Akhir Tahun
                  </span>
                </div>
                <h1 className="font-display text-[34px] font-black leading-[1.03] tracking-tight md:text-[42px] lg:text-[50px]">
                  Koleksi Akhir Tahun,
                  <br />
                  Untuk Setiap Gaya.
                </h1>
                <p className="mt-4 max-w-md text-[14px] leading-relaxed text-white/65">
                  Kurasi terbaru dari ratusan penjual terpercaya — dikirim dengan manifest
                  yang jelas, tanpa drama.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/products"
                    className="tag inline-flex text-[12px]"
                    style={{ background: "var(--stamp-red)" }}
                  >
                    Belanja Sekarang →
                  </Link>
                  <Link
                    href="/products?promo=1"
                    className="font-mono inline-flex items-center gap-1.5 rounded-[2px] border border-dashed border-white/30 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/90 transition-colors hover:border-white hover:bg-white/10"
                  >
                    Lihat Promo
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Panel Manifest Dispatch (Desktop & Tablet) */}
              <div className="rounded-sm border border-white/15 bg-white/[0.04] p-4 sm:p-5">
                <div className="mb-3.5 flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/60">
                    Manifest / Ringkasan
                  </span>
                  <span className="font-mono flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/60">
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full"
                      style={{ background: "var(--stamp-red)" }}
                    />
                    Aktif
                  </span>
                </div>

                <dl className="grid grid-cols-3 gap-4">
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-widest text-white/50">
                      Kategori
                    </dt>
                    <dd className="font-display mt-0.5 text-xl font-extrabold">{categories.length}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-widest text-white/50">
                      Promo
                    </dt>
                    <dd className="font-display mt-0.5 text-xl font-extrabold">{promoProducts.length}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-widest text-white/50">
                      Populer
                    </dt>
                    <dd className="font-display mt-0.5 text-xl font-extrabold">{popularProducts.length}</dd>
                  </div>
                </dl>

                {heroSpotlight.length > 0 && (
                  <div className="mt-4 border-t border-dashed border-white/15 pt-3.5">
                    <p className="font-mono mb-2.5 text-[9.5px] uppercase tracking-[0.16em] text-white/50">
                      Sorotan Edisi
                    </p>
                    <div className="space-y-2">
                      {heroSpotlight.map((item) => {
                        const effective = getEffectivePrice(item.price, item.discountPercent);
                        return (
                          <Link
                            key={item.id}
                            href={`/products/${item.slug}`}
                            className="group flex items-center gap-3 rounded-sm border border-white/10 bg-white/[0.03] p-2 transition-colors hover:border-white/30 hover:bg-white/[0.08]"
                          >
                            {item.images[0]?.url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.images[0].url}
                                alt={item.name}
                                className="h-10 w-10 shrink-0 rounded-[2px] object-cover"
                              />
                            ) : (
                              <div className="h-10 w-10 shrink-0 rounded-[2px] bg-white/10" />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[12px] font-medium text-white/95 group-hover:underline">
                                {item.name}
                              </p>
                              <p className="font-mono text-[10.5px] text-white/60">
                                Rp{effective.toLocaleString("id-ID")}
                              </p>
                            </div>
                            {item.discountPercent > 0 && (
                              <span
                                className="font-mono shrink-0 rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold text-white"
                                style={{ background: "var(--stamp-red)" }}
                              >
                                -{item.discountPercent}%
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ---- Editorial Manifest Strip (Tablet & Desktop) ---- */}
          <div
            className="mb-8 hidden grid-cols-3 divide-x rounded-sm border md:grid"
            style={{ background: "var(--paper)", borderColor: "var(--line)" }}
          >
            {[
              {
                num: "01",
                title: "Kurasi Penjual Lokal",
                desc: "Ragam toko fashion independen dalam satu katalog terstruktur.",
              },
              {
                num: "02",
                title: "Tarif Ongkir Jelas",
                desc: "Cek ongkos kirim langsung per toko sebelum menyelesaikan pesanan.",
              },
              {
                num: "03",
                title: "Checkout Terintegrasi",
                desc: "Pembayaran multi-toko praktis dan aman melalui Midtrans.",
              },
            ].map((item) => (
              <div key={item.num} className="flex items-start gap-3 px-4 py-3.5 lg:px-5" style={{ borderColor: "var(--line)" }}>
                <span
                  className="font-mono mt-0.5 text-[11px] font-bold"
                  style={{ color: "var(--stamp-red)" }}
                >
                  {item.num}
                </span>
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold" style={{ color: "var(--ink)" }}>
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11.5px] leading-snug" style={{ color: "var(--gray)" }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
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
                  <span
                    className="flex h-14 w-14 items-center justify-center rounded-full border"
                    style={{ background: "#fff", borderColor: "var(--line)" }}
                  >
                    <Icon className="h-6 w-6" strokeWidth={1.7} />
                  </span>
                  <span className="line-clamp-1">{category.name}</span>
                </Link>
              );
            })}
          </div>

          <section
            className="mb-10 hidden rounded-sm border px-4 py-3.5 sm:block lg:px-5"
            style={{ background: "var(--paper)", borderColor: "var(--line)" }}
          >
            <div className="mb-3 flex items-center justify-between">
              <span
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: "var(--gray)" }}
              >
                Index Kategori
              </span>
              <Link
                href="/products"
                className="font-mono text-[10px] font-semibold uppercase tracking-wider hover:underline"
                style={{ color: "var(--stamp-blue)" }}
              >
                Semua Produk →
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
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
          </section>

          {/* ---- Promo ---- */}
          <PromoSection products={promoProducts} />

          {/* ---- Rekomendasi Untukmu (personal, baca kategori+brand yang sering dilihat) ---- */}
          {personalized.products.length > 0 && (
            <section className="mb-10 sm:mb-12">
              <div className="section-title mb-1">
                <span>Rekomendasi Untukmu</span>
                <Link href="/products" className="see-all">
                  Lihat Semua →
                </Link>
              </div>
              {personalized.basisLabel && (
                <p className="font-mono mb-4 text-[10.5px]" style={{ color: "var(--gray)" }}>
                  {personalized.basisLabel}
                </p>
              )}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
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
            <section className="mb-10 sm:mb-12">
              <div className="section-title mb-4">
                <span>Dilihat Terakhir</span>
                <Link href="/products" className="see-all">
                  Lihat Semua →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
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
                Lihat Semua →
              </Link>
            </div>
            {popularProducts.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--gray)" }}>
                Belum ada produk.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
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
      <Footer />
    </div>
  );
}
