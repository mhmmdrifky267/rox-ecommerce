// components/product/VariantSelector.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart.store";
import { WishlistButton } from "@/components/product/WishlistButton";

type Variant = {
  id: string;
  size: string | null;
  color: string | null;
  stock: number;
};

export function VariantSelector({
  variants,
  productId,
  initialWishlisted,
}: {
  variants: Variant[];
  productId: string;
  initialWishlisted: boolean;
}) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);

  const [selectedId, setSelectedId] = useState(variants[0]?.id ?? null);
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selected = variants.find((v) => v.id === selectedId);

  async function handleAddToCart(checkout = false) {
    if (!selected) return;
    setStatus("loading");
    setErrorMsg(null);

    const success = await addItem(selected.id, qty);

    if (success) {
      setStatus("success");
      if (checkout) {
        const cartItem = useCartStore
          .getState()
          .items.find((item) => item.variant.id === selected.id);
        if (!cartItem) {
          setStatus("error");
          setErrorMsg("Barang masuk keranjang, tetapi checkout tidak dapat dibuka.");
          return;
        }
        router.push(`/checkout?items=${encodeURIComponent(cartItem.id)}`);
        return;
      }
      setTimeout(() => setStatus("idle"), 3000);
      return;
    }

    const storeError = useCartStore.getState().error;

    if (storeError === "Tidak diizinkan") {
      // Belum login — arahkan ke halaman login
      router.push("/login");
      return;
    }

    setStatus("error");
    setErrorMsg(storeError ?? "Gagal menambahkan ke keranjang.");
  }

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <p
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: "var(--gray)" }}
        >
          Pilih Varian
        </p>
        {selected && (
          <p
            className="font-mono text-[11px]"
            style={{ color: selected.stock > 0 ? "var(--moss)" : "var(--stamp-red)" }}
          >
            {selected.stock > 0 ? `Stok: ${selected.stock}` : "Stok habis"}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => {
          const label = [variant.size, variant.color].filter(Boolean).join(" / ");
          const isOutOfStock = variant.stock === 0;
          const active = selectedId === variant.id;

          return (
            <button
              key={variant.id}
              type="button"
              disabled={isOutOfStock}
              onClick={() => {
                setSelectedId(variant.id);
                setQty(1);
              }}
              className={`rounded-[3px] border px-3.5 py-2 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:line-through disabled:opacity-40`}
              style={{
                background: active ? "var(--ink)" : "#fff",
                color: active ? "var(--paper)" : "var(--ink)",
                borderColor: active ? "var(--ink)" : "var(--line)",
              }}
            >
              {label || "Default"}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mt-4 flex items-center gap-3">
          <span
            className="font-mono text-[10px] uppercase tracking-[0.14em]"
            style={{ color: "var(--gray)" }}
          >
            Jumlah
          </span>
          <div
            className="inline-flex items-center rounded-[3px] border bg-white"
            style={{ borderColor: "var(--line)" }}
          >
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="flex h-8 w-8 items-center justify-center text-sm hover:bg-black/5"
              aria-label="Kurangi jumlah"
            >
              −
            </button>
            <span className="font-mono w-9 text-center text-[13px] font-semibold">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(selected.stock, q + 1))}
              className="flex h-8 w-8 items-center justify-center text-sm hover:bg-black/5"
              aria-label="Tambah jumlah"
            >
              +
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <p className="mt-3 text-[13px]" style={{ color: "var(--stamp-red)" }}>
          {errorMsg}
        </p>
      )}
      {status === "success" && (
        <p className="mt-3 text-[13px] font-medium" style={{ color: "var(--moss)" }} role="status" aria-live="polite">
          ✓ Berhasil ditambahkan ke keranjang!
        </p>
      )}

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px] gap-2.5">
        <button
          type="button"
          onClick={() => handleAddToCart()}
          disabled={!selected || selected.stock === 0 || status === "loading"}
          className="btn btn-outline h-11 min-w-0 px-3 text-[11.5px] sm:text-[12px]"
        >
          {status === "loading" ? "Proses..." : "+ Keranjang"}
        </button>
        <button
          type="button"
          onClick={() => handleAddToCart(true)}
          disabled={!selected || selected.stock === 0 || status === "loading"}
          className="btn btn-primary h-11 min-w-0 px-3 text-[11.5px] sm:text-[12px]"
        >
          Checkout
        </button>
        <WishlistButton
          productId={productId}
          initialWishlisted={initialWishlisted}
        />
      </div>
    </div>
  );
}
