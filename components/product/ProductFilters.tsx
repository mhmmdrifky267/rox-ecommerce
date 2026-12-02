// components/product/ProductFilters.tsx
//
// Search bar + tombol "Filter" (mobile bottom-sheet, tablet dropdown).
// Di desktop (lg+), sidebar filter tampil langsung di sisi kiri katalog.

"use client";

import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";

type Category = { id: string; name: string; slug: string };

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "price_desc", label: "Harga Tinggi ke Rendah" },
  { value: "price_asc", label: "Harga Rendah ke Tinggi" },
  { value: "discount", label: "Diskon Terbesar" },
];

export function ProductFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);
  // Inisialisasi SEKALI dari URL saat mount — parent me-remount via prop `key`
  // setiap URL berubah dari luar.
  const [search, setSearch] = useState(() => searchParams.get("search") ?? "");
  const [category, setCategory] = useState(() => searchParams.get("category") ?? "");
  const [sort, setSort] = useState(() => searchParams.get("sort") ?? "newest");

  function buildUrl(overrides: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    const merged = { search, category, sort, ...overrides };

    Object.entries(merged).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    params.delete("promo"); // filter manual keluar dari mode "promo" khusus
    params.delete("page"); // reset ke halaman 1 tiap filter berubah

    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push(buildUrl({}));
  }

  function handleClearSearch() {
    setSearch("");
    router.push(buildUrl({ search: "" }));
  }

  function handleApplyFilters() {
    router.push(buildUrl({}));
    setOpen(false);
  }

  function handleReset() {
    setCategory("");
    setSort("newest");
    router.push(pathname);
    setOpen(false);
  }

  const activeCount = (category ? 1 : 0) + (sort !== "newest" ? 1 : 0);

  return (
    <div className="relative mb-5">
      <div className="flex gap-2">
        <form onSubmit={handleSearchSubmit} className="relative flex flex-1 items-center">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: "var(--gray)" }}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk..."
            className="w-full py-2.5 pl-9 pr-8 text-sm sm:pr-20"
            style={{
              border: "1px solid var(--line)",
              borderRadius: "3px",
              background: "#fff",
            }}
          />
          {search && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:opacity-70 sm:right-14"
              style={{ color: "var(--gray)" }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="submit"
            className="font-mono absolute right-1.5 top-1/2 hidden -translate-y-1/2 rounded-[2px] px-2.5 py-1 text-[10.5px] font-semibold uppercase sm:inline-flex"
            style={{ background: "var(--ink)", color: "var(--paper)" }}
          >
            Cari
          </button>
        </form>

        <button
          onClick={() => setOpen(true)}
          className="tag tag-ghost whitespace-nowrap lg:hidden"
          style={{ paddingLeft: "12px" }}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filter
          {activeCount > 0 && (
            <span
              className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full text-[9px] text-white"
              style={{ background: "var(--stamp-red)" }}
            >
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {open && (
        <>
          <div
            className="fixed inset-0 z-60 bg-black/40 sm:bg-transparent lg:hidden"
            onClick={() => setOpen(false)}
          />

          <div
            className="fixed inset-x-0 bottom-0 z-61 max-h-[75vh] overflow-y-auto rounded-t-lg p-5 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:max-h-none sm:w-80 sm:rounded-md sm:p-4 lg:hidden"
            style={{
              background: "var(--paper)",
              border: "1px solid var(--line)",
              boxShadow: "0 16px 40px -12px rgba(22,23,26,0.35)",
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-[15px] font-bold">Filter &amp; Urutkan</span>
              <button onClick={() => setOpen(false)} aria-label="Tutup">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="field">
              <label>Kategori</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Semua Kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-2">
              <label
                className="font-mono mb-2 block text-[10px] uppercase tracking-wide"
                style={{ color: "var(--gray)" }}
              >
                Urutkan
              </label>
              <div className="space-y-1">
                {SORT_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2 py-1.5 text-[13px]"
                  >
                    <input
                      type="radio"
                      name="sort"
                      checked={sort === opt.value}
                      onChange={() => setSort(opt.value)}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button onClick={handleReset} className="btn btn-outline flex-1">
                Reset
              </button>
              <button onClick={handleApplyFilters} className="btn btn-primary flex-1">
                Terapkan
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
