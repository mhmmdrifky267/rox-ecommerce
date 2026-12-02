// components/product/PromoSection.tsx
//
// Section ini SENGAJA dikasih identitas visual beda (background gelap +
// aksen merah) dari section lain di homepage — supaya langsung kelihatan
// beda dan menarik perhatian, pola umum di e-commerce (Shopee/Zalora selalu
// kasih section flash sale/promo warna kontras).

import Link from "next/link";
import { ProductCard } from "./ProductCard";

type PromoProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  discountPercent: number;
  createdAt: Date;
  images: { url: string }[];
  seller: { storeName: string };
};

export function PromoSection({ products }: { products: PromoProduct[] }) {
  if (products.length === 0) return null;

  return (
    <section
      className="relative mb-10 overflow-hidden rounded-md px-4 py-6 sm:mb-12 sm:px-6 sm:py-8 lg:px-8"
      style={{ background: "var(--ink)" }}
    >
      {/* corner registration marks */}
      <span className="pointer-events-none absolute left-3 top-3 hidden h-3.5 w-3.5 border-l border-t border-white/20 sm:block" />
      <span className="pointer-events-none absolute right-3 top-3 hidden h-3.5 w-3.5 border-r border-t border-white/20 sm:block" />
      <span className="pointer-events-none absolute bottom-3 left-3 hidden h-3.5 w-3.5 border-b border-l border-white/20 sm:block" />
      <span className="pointer-events-none absolute bottom-3 right-3 hidden h-3.5 w-3.5 border-b border-r border-white/20 sm:block" />

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="relative mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
        <div className="flex items-center gap-3">
          <span
            className="stamp"
            style={{ color: "#fff", borderColor: "#fff", background: "transparent" }}
          >
            Promo
          </span>
          <div>
            <span className="font-display text-[17px] font-extrabold tracking-tight text-white sm:text-[19px]">
              Lagi Diskon
            </span>
            <p className="font-mono hidden text-[10px] uppercase tracking-[0.14em] text-white/50 sm:block">
              Potongan harga terbaik · {products.length} item pilihan
            </p>
          </div>
        </div>
        <Link
          href="/products?promo=1"
          className="see-all"
          style={{ color: "var(--stamp-red)" }}
        >
          Lihat Lainnya →
        </Link>
      </div>

      {/* Scroll horizontal di mobile (lebih hemat tempat vertikal & terasa
          seperti carousel promo di app e-commerce), grid adaptif di tablet & desktop */}
      <div className="scroll-rail relative -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-3 lg:grid-cols-5">
        {products.map((product) => (
          <div key={product.id} className="w-[42%] shrink-0 sm:w-auto">
            <ProductCard
              slug={product.slug}
              name={product.name}
              price={product.price}
              discountPercent={product.discountPercent}
              createdAt={product.createdAt}
              imageUrl={product.images[0]?.url}
              storeName={product.seller.storeName}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
