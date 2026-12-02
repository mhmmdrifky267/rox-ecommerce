// app/(shop)/cart/page.tsx
//
// Client Component supaya ubah qty / hapus item terasa instan tanpa reload.

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart.store";
import { getEffectivePrice } from "@/lib/pricing";
import { Trash2 } from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const { items, isLoading, fetchCart, updateQty, removeItem } =
    useCartStore();
  const [selectedItemIds, setSelectedItemIds] = useState<string[] | null>(null);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const groups = useMemo(() => {
    const groupedItems = new Map<
      string,
      { storeName: string; items: typeof items }
    >();

    for (const item of items) {
      const seller = item.variant.product.seller;
      const group = groupedItems.get(seller.id);
      if (group) {
        group.items.push(item);
      } else {
        groupedItems.set(seller.id, { storeName: seller.storeName, items: [item] });
      }
    }

    return Array.from(groupedItems.values());
  }, [items]);

  const itemIdSet = new Set(items.map((item) => item.id));
  const selectedIds =
    selectedItemIds === null
      ? items.map((item) => item.id)
      : selectedItemIds.filter((itemId) => itemIdSet.has(itemId));
  const selectedIdSet = new Set(selectedIds);

  const selectedQty = items.reduce(
    (sum, item) => (selectedIdSet.has(item.id) ? sum + item.qty : sum),
    0
  );

  const selectedTotal = items.reduce(
    (sum, item) =>
      selectedIdSet.has(item.id)
        ? sum +
          getEffectivePrice(
            item.variant.product.price,
            item.variant.product.discountPercent
          ) *
            item.qty
        : sum,
    0
  );

  function toggleItem(itemId: string) {
    const selected = new Set(selectedIds);
    if (selected.has(itemId)) selected.delete(itemId);
    else selected.add(itemId);
    setSelectedItemIds(Array.from(selected));
  }

  function toggleAllItems() {
    setSelectedItemIds(
      selectedIds.length === items.length ? [] : items.map((item) => item.id)
    );
  }

  if (isLoading && items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--gray)" }}>
          Memuat keranjang...
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div
          className="flex flex-col items-center gap-3 rounded-sm py-16 text-center"
          style={{ border: "1px dashed var(--line)", background: "var(--paper)" }}
        >
          <span className="stamp">Kosong</span>
          <p className="text-[13.5px]" style={{ color: "var(--gray)" }}>
            Keranjang kamu masih kosong.
          </p>
          <Link href="/products" className="btn btn-outline mt-1">
            Mulai Belanja →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="section-title mb-6">
        <div className="flex items-baseline gap-3">
          <span>Keranjang Belanja</span>
          <span className="font-mono text-[11px] font-normal" style={{ color: "var(--gray)" }}>
            {items.length} item · {groups.length} toko
          </span>
        </div>
        <Link href="/products" className="see-all">
          Tambah Produk →
        </Link>
      </div>

      <div className="lg:grid lg:grid-cols-[1fr_340px] lg:items-start lg:gap-8">
        <div>
          <label
            className="mb-4 flex cursor-pointer items-center gap-2.5 rounded-sm border px-4 py-3 text-[13px] font-medium"
            style={{ borderColor: "var(--line)", background: "var(--paper)" }}
          >
            <input
              type="checkbox"
              checked={selectedIds.length === items.length}
              onChange={toggleAllItems}
            />
            <span>Pilih semua barang ({items.length})</span>
          </label>

          <div className="space-y-4">
            {groups.map((group) => (
              <section
                key={group.items[0].variant.product.seller.id}
                className="rounded-md border p-4 sm:p-5"
                style={{ borderColor: "var(--line)", background: "#fff" }}
              >
                <div
                  className="mb-4 flex items-center justify-between border-b pb-3"
                  style={{ borderColor: "var(--line)" }}
                >
                  <h2 className="font-display text-[15px] font-extrabold">{group.storeName}</h2>
                  <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--gray)" }}>
                    {group.items.length} item
                  </span>
                </div>

                <div className="divide-y divide-dashed" style={{ borderColor: "var(--line)" }}>
                  {group.items.map((item) => {
                    const effectivePrice = getEffectivePrice(
                      item.variant.product.price,
                      item.variant.product.discountPercent
                    );
                    return (
                      <div key={item.id} className="flex gap-3.5 py-4 first:pt-0 last:pb-0">
                        <input
                          type="checkbox"
                          aria-label={`Pilih ${item.variant.product.name}`}
                          checked={selectedIdSet.has(item.id)}
                          onChange={() => toggleItem(item.id)}
                          className="mt-1.5"
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.variant.product.images[0]?.url}
                          alt={item.variant.product.name}
                          className="h-24 w-20 shrink-0 rounded-[4px] border object-cover sm:h-28 sm:w-24"
                          style={{ borderColor: "var(--line)" }}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
                            <div className="min-w-0">
                              <Link
                                href={`/products/${item.variant.product.slug}`}
                                className="line-clamp-2 text-[13.5px] font-semibold leading-snug hover:underline sm:text-[14px]"
                              >
                                {item.variant.product.name}
                              </Link>
                              <p className="font-mono mt-0.5 text-[11px]" style={{ color: "var(--gray)" }}>
                                {[item.variant.size, item.variant.color]
                                  .filter(Boolean)
                                  .join(" / ") || "Default"}
                              </p>
                            </div>

                            <p className="font-mono shrink-0 text-[13.5px] font-bold">
                              Rp{(effectivePrice * item.qty).toLocaleString("id-ID")}
                            </p>
                          </div>

                          <p className="font-mono mt-1 text-[11.5px]" style={{ color: "var(--gray)" }}>
                            Rp{effectivePrice.toLocaleString("id-ID")} / item
                            {item.variant.product.discountPercent > 0 && (
                              <span className="ml-2 text-[10.5px] line-through opacity-70">
                                Rp{item.variant.product.price.toLocaleString("id-ID")}
                              </span>
                            )}
                          </p>

                          <div className="mt-3 flex items-center gap-3">
                            <div
                              className="inline-flex items-center rounded-[3px] border"
                              style={{ borderColor: "var(--line)", background: "var(--paper)" }}
                            >
                              <button
                                onClick={() => updateQty(item.id, item.qty - 1)}
                                className="flex h-7 w-7 items-center justify-center text-sm hover:bg-black/5"
                                aria-label="Kurangi jumlah"
                              >
                                −
                              </button>
                              <span className="font-mono w-7 text-center text-[12px] font-semibold">
                                {item.qty}
                              </span>
                              <button
                                onClick={() => updateQty(item.id, item.qty + 1)}
                                disabled={item.qty >= item.variant.stock}
                                className="flex h-7 w-7 items-center justify-center text-sm hover:bg-black/5 disabled:opacity-40"
                                aria-label="Tambah jumlah"
                              >
                                +
                              </button>
                            </div>

                            <button
                              onClick={() => removeItem(item.id)}
                              className="font-mono ml-auto inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider hover:underline"
                              style={{ color: "var(--stamp-red)" }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>

        {/* Ringkasan Manifest Desktop (lg+) */}
        <aside
          className="hidden rounded-md border p-5 lg:sticky lg:top-24 lg:block"
          style={{ background: "var(--paper)", borderColor: "var(--line)" }}
        >
          <p
            className="font-mono border-b pb-3 text-[10.5px] font-semibold uppercase tracking-[0.16em]"
            style={{ borderColor: "var(--line)", color: "var(--ink)" }}
          >
            Ringkasan Manifest
          </p>

          <div className="mt-4 space-y-2.5 text-[13px]">
            <div className="flex justify-between">
              <span style={{ color: "var(--gray)" }}>Item dipilih</span>
              <span className="font-mono font-semibold">{selectedIds.length} produk ({selectedQty} pcs)</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "var(--gray)" }}>Ongkos kirim</span>
              <span className="font-mono text-[11.5px]" style={{ color: "var(--gray)" }}>Dihitung saat checkout</span>
            </div>
          </div>

          <hr className="divider-dash my-4" />

          <div className="flex items-baseline justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--gray)" }}>
              Subtotal
            </span>
            <strong className="font-mono text-xl font-bold">
              Rp{selectedTotal.toLocaleString("id-ID")}
            </strong>
          </div>

          <button
            onClick={() =>
              router.push(`/checkout?items=${encodeURIComponent(selectedIds.join(","))}`)
            }
            disabled={selectedIds.length === 0}
            className="btn btn-primary mt-5 w-full"
          >
            Checkout ({selectedIds.length}) →
          </button>
        </aside>
      </div>

      {/* Sticky bottom bar untuk mobile & tablet (< lg) */}
      <div
        className="sticky bottom-17 z-30 -mx-4 mt-8 flex items-center justify-between border-t bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(22,23,26,.08)] md:bottom-0 sm:mx-0 sm:rounded-md sm:border sm:px-5 sm:shadow-none lg:hidden"
        style={{ borderColor: "var(--line)" }}
      >
        <p className="text-sm">
          <span className="block font-mono text-[9px] uppercase" style={{ color: "var(--gray)" }}>
            Total dipilih ({selectedQty} pcs)
          </span>
          <strong className="font-mono text-base">Rp{selectedTotal.toLocaleString("id-ID")}</strong>
        </p>
        <button
          onClick={() =>
            router.push(`/checkout?items=${encodeURIComponent(selectedIds.join(","))}`)
          }
          disabled={selectedIds.length === 0}
          className="btn btn-primary h-11 px-5"
        >
          Checkout ({selectedIds.length})
        </button>
      </div>
    </div>
  );
}
