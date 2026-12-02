// components/product/StoreSection.tsx

import Link from "next/link";
import { ProductCard } from "./ProductCard";
import { ChatStartButton } from "@/components/chat/ChatStartButton";
import { Store } from "lucide-react";

type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  images: { url: string }[];
};

type StoreSectionProps = {
  sellerId: string;
  storeName: string;
  storeLogo?: string | null;
  products: StoreProduct[];
  productId?: string;
};

export function StoreSection({
  sellerId,
  storeName,
  storeLogo,
  products,
  productId,
}: StoreSectionProps) {
  return (
    <section
      className="mt-12 rounded-md border p-5 sm:p-6"
      style={{ background: "var(--paper)", borderColor: "var(--line)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href={`/store/${sellerId}`} className="flex items-center gap-3.5 group">
          <div
            className="flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-white"
            style={{ borderColor: "var(--line)" }}
          >
            {storeLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={storeLogo}
                alt={storeName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-display text-lg font-extrabold" style={{ color: "var(--stamp-blue)" }}>
                {storeName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em]" style={{ color: "var(--gray)" }}>
              Penjual Terdaftar
            </p>
            <p className="font-display text-[17px] font-extrabold group-hover:underline">
              {storeName}
            </p>
          </div>
        </Link>

        <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <ChatStartButton
            sellerId={sellerId}
            productId={productId}
            className="btn btn-outline flex items-center justify-center gap-2 py-2.5 px-3 text-[11.5px] sm:px-4"
          />
          <Link
            href={`/store/${sellerId}`}
            className="btn btn-primary flex items-center justify-center gap-2 py-2.5 px-3 text-[11.5px] sm:px-4"
          >
            <Store className="h-3.5 w-3.5" />
            Kunjungi Toko
          </Link>
        </div>
      </div>

      {products.length > 0 && (
        <div className="mt-6 border-t border-dashed pt-5" style={{ borderColor: "var(--line)" }}>
          <div className="mb-3.5 flex items-center justify-between">
            <p
              className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: "var(--gray)" }}
            >
              Produk Lain dari Toko Ini
            </p>
            <Link href={`/store/${sellerId}`} className="see-all">
              Lihat Toko →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                slug={product.slug}
                name={product.name}
                price={product.price}
                imageUrl={product.images[0]?.url}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
