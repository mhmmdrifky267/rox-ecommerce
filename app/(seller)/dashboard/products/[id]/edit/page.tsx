// app/(seller)/dashboard/products/[id]/edit/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { UploadButton } from "@/lib/uploadthing";

type Variant = { size: string; color: string; stock: number };
type Category = { id: string; name: string };

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountEnabled, setDiscountEnabled] = useState(false);
  const [discountPercent, setDiscountPercent] = useState("10");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState<Variant[]>([
    { size: "", color: "", stock: 0 },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadCategories() {
      const res = await fetch("/api/categories");
      if (res.ok) setCategories(await res.json());
    }
    loadCategories();
  }, []);

  useEffect(() => {
    async function loadProduct() {
      const res = await fetch(`/api/seller/products/${params.id}`);
      if (!res.ok) {
        setError("Produk tidak ditemukan atau bukan milik kamu");
        setLoading(false);
        return;
      }

      const product = await res.json();
      setName(product.name);
      setBrand(product.brand ?? "");
      setDescription(product.description);
      setPrice(String(product.price));
      setDiscountEnabled(product.discountPercent > 0);
      setDiscountPercent(String(product.discountPercent || 10));
      setCategoryId(product.categoryId);
      setImages(product.images.map((img: { url: string }) => img.url));
      setVariants(
        product.variants.map(
          (v: { size: string | null; color: string | null; stock: number }) => ({
            size: v.size ?? "",
            color: v.color ?? "",
            stock: v.stock,
          })
        )
      );
      setLoading(false);
    }
    loadProduct();
  }, [params.id]);

  function addVariant() {
    setVariants([...variants, { size: "", color: "", stock: 0 }]);
  }

  function updateVariant(index: number, field: keyof Variant, value: string) {
    const next = [...variants];
    next[index] = {
      ...next[index],
      [field]: field === "stock" ? Number(value) : value,
    };
    setVariants(next);
  }

  function removeVariant(index: number) {
    setVariants(variants.filter((_, i) => i !== index));
  }

  function removeImage(url: string) {
    setImages(images.filter((img) => img !== url));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const res = await fetch(`/api/seller/products/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        brand: brand || undefined,
        description,
        price: Number(price),
        discountPercent: discountEnabled ? Number(discountPercent) : 0,
        categoryId,
        images,
        variants,
      }),
    });

    setSaving(false);

    if (!res.ok) {
      const data = await res.json();
      setError(
        typeof data.error === "string"
          ? data.error
          : Object.values(data.error).flat().join(", ")
      );
      return;
    }

    router.push("/dashboard/products");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--gray)" }}>
          Memuat produk...
        </p>
      </div>
    );
  }

  if (error && !name) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 text-center sm:px-6 lg:px-8" style={{ color: "var(--stamp-red)" }}>
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="section-title mb-6">
        <span>Edit Produk</span>
        <Link href="/dashboard/products" className="see-all">
          ← Kembali
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-md border p-5 sm:p-6"
        style={{ background: "var(--paper)", borderColor: "var(--line)" }}
      >
        <div className="field">
          <label>Nama Produk</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Brand (opsional)</label>
          <input
            placeholder="mis. Adidas, Vans, buatan sendiri..."
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Deskripsi</label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <div className="field">
            <label>Harga (Rp)</label>
            <input
              type="number"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Kategori</label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Pilih kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <hr className="divider-dash my-5" />

        {/* ---- Diskon (opsional) ---- */}
        <div className="mb-5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: "var(--gray)" }}>
              Diskon Produk
            </span>
            <button
              type="button"
              onClick={() => setDiscountEnabled((v) => !v)}
              className={discountEnabled ? "tag tag-moss" : "tag tag-ghost"}
            >
              {discountEnabled ? "Diskon Aktif" : "Aktifkan Diskon"}
            </button>
          </div>

          {discountEnabled && (
            <div
              className="flex flex-wrap items-center gap-3 rounded-sm border bg-white p-3"
              style={{ borderColor: "var(--line)" }}
            >
              <input
                type="number"
                min={1}
                max={90}
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                className="w-20 rounded-[3px] border px-3 py-2 text-sm"
                style={{ borderColor: "var(--line)" }}
              />
              <span className="text-sm" style={{ color: "var(--gray)" }}>
                % potongan — harga jual jadi{" "}
                <span className="product-price">
                  Rp
                  {price
                    ? Math.round(
                        Number(price) * (1 - Number(discountPercent || 0) / 100)
                      ).toLocaleString("id-ID")
                    : 0}
                </span>
              </span>
            </div>
          )}
        </div>

        <hr className="divider-dash my-5" />

        {/* ---- Gambar ---- */}
        <div className="mb-5">
          <p className="font-mono mb-2.5 text-[10px] uppercase tracking-[0.08em]" style={{ color: "var(--gray)" }}>
            Gambar Produk ({images.length}/5)
          </p>

          <div className="mb-3 flex flex-wrap gap-2.5">
            {images.map((url) => (
              <div key={url} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt="Preview produk"
                  className="h-20 w-20 rounded-sm border object-cover"
                  style={{ borderColor: "var(--line)" }}
                />
                <button
                  type="button"
                  onClick={() => removeImage(url)}
                  aria-label="Hapus gambar"
                  className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full text-xs text-white"
                  style={{ background: "var(--stamp-red)" }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          {images.length < 5 && (
            <UploadButton
              endpoint="productImage"
              onClientUploadComplete={(res) => {
                const urls = res.map((file) => file.url);
                setImages((prev) => [...prev, ...urls]);
              }}
              onUploadError={(err) => setError(`Upload gagal: ${err.message}`)}
            />
          )}
        </div>

        <hr className="divider-dash my-5" />

        {/* ---- Varian ---- */}
        <div className="mb-5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: "var(--gray)" }}>
              Varian Produk
            </span>
            <button
              type="button"
              onClick={addVariant}
              className="tag tag-blue"
              style={{ paddingLeft: "12px" }}
            >
              + Tambah Varian
            </button>
          </div>

          <div className="space-y-2.5">
            {variants.map((variant, index) => (
              <div key={index} className="flex flex-wrap gap-2 sm:flex-nowrap">
                <input
                  placeholder="Ukuran (mis. M)"
                  value={variant.size}
                  onChange={(e) => updateVariant(index, "size", e.target.value)}
                  className="min-w-0 flex-1 rounded-[3px] border bg-white px-3 py-2 text-sm"
                  style={{ borderColor: "var(--line)" }}
                />
                <input
                  placeholder="Warna (mis. Hitam)"
                  value={variant.color}
                  onChange={(e) => updateVariant(index, "color", e.target.value)}
                  className="min-w-0 flex-1 rounded-[3px] border bg-white px-3 py-2 text-sm"
                  style={{ borderColor: "var(--line)" }}
                />
                <input
                  type="number"
                  placeholder="Stok"
                  value={variant.stock}
                  onChange={(e) => updateVariant(index, "stock", e.target.value)}
                  className="w-24 rounded-[3px] border bg-white px-3 py-2 text-sm"
                  style={{ borderColor: "var(--line)" }}
                />
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeVariant(index)}
                    className="font-mono px-2 text-xs uppercase hover:underline"
                    style={{ color: "var(--stamp-red)" }}
                  >
                    Hapus
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {error && (
          <p className="mb-4 text-[13px]" style={{ color: "var(--stamp-red)" }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving || images.length === 0}
          className="btn btn-primary w-full"
        >
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </form>
    </div>
  );
}
