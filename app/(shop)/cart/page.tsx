// app/(shop)/cart/page.tsx
//
// Ini Client Component ("use client") — beda dengan halaman katalog/detail
// yang Server Component. Kenapa? Karena isi cart harus terasa instan saat
// diubah (ubah qty, hapus item) tanpa reload halaman. Data cart juga milik
// user yang sedang login, jadi tidak perlu di-cache/SEO seperti katalog.

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart.store";
import { getEffectivePrice } from "@/lib/pricing";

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
    return <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">Memuat keranjang...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-gray-500">Keranjang kamu masih kosong.</p>
        <Link href="/products" className="mt-4 inline-block text-blue-600">
          Mulai belanja →
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-2xl font-bold">Keranjang Belanja</h1>

      <label className="mb-4 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={selectedIds.length === items.length}
          onChange={toggleAllItems}
        />
        Pilih semua barang
      </label>

      <div className="space-y-6">
        {groups.map((group) => (
          <section key={group.items[0].variant.product.seller.id}>
            <h2 className="mb-2 font-semibold">{group.storeName}</h2>
            <div className="space-y-3">
              {group.items.map((item) => (
                <div key={item.id} className="flex gap-4 rounded-md border p-3">
                  <input
                    type="checkbox"
                    aria-label={`Pilih ${item.variant.product.name}`}
                    checked={selectedIdSet.has(item.id)}
                    onChange={() => toggleItem(item.id)}
                    className="mt-1"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.variant.product.images[0]?.url}
                    alt={item.variant.product.name}
                    className="h-20 w-20 rounded-md object-cover"
                  />

                  <div className="flex-1">
                    <Link
                      href={`/products/${item.variant.product.slug}`}
                      className="font-medium hover:underline"
                    >
                      {item.variant.product.name}
                    </Link>
                    <p className="text-sm text-gray-500">
                      {[item.variant.size, item.variant.color]
                        .filter(Boolean)
                        .join(" / ")}
                    </p>
                    <p className="mt-1 font-semibold">
                      Rp
                      {getEffectivePrice(
                        item.variant.product.price,
                        item.variant.product.discountPercent
                      ).toLocaleString("id-ID")}
                      {item.variant.product.discountPercent > 0 && (
                        <span className="ml-2 text-xs text-gray-400 line-through">
                          Rp{item.variant.product.price.toLocaleString("id-ID")}
                        </span>
                      )}
                    </p>

                    <div className="mt-2 flex items-center gap-3">
                      <button
                        onClick={() => updateQty(item.id, item.qty - 1)}
                        className="h-7 w-7 rounded-md border"
                      >
                        −
                      </button>
                      <span className="w-6 text-center">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.id, item.qty + 1)}
                        disabled={item.qty >= item.variant.stock}
                        className="h-7 w-7 rounded-md border disabled:opacity-40"
                      >
                        +
                      </button>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="ml-4 text-sm text-red-600"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between border-t pt-4">
        <p className="text-lg font-semibold">
          Total dipilih: Rp{selectedTotal.toLocaleString("id-ID")}
        </p>
        <button
          onClick={() =>
            router.push(`/checkout?items=${encodeURIComponent(selectedIds.join(","))}`)
          }
          disabled={selectedIds.length === 0}
          className="rounded-md bg-black px-6 py-2 text-white disabled:opacity-40"
        >
          Checkout ({selectedIds.length})
        </button>
      </div>
    </div>
  );
}