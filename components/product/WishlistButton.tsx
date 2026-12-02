// components/product/WishlistButton.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";

export function WishlistButton({
  productId,
  initialWishlisted = false,
}: {
  productId: string;
  initialWishlisted?: boolean;
}) {
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle(e: React.MouseEvent) {
    e.preventDefault(); // cegah <Link> pembungkus ikut ter-klik (kalau dipasang di ProductCard)
    e.stopPropagation();

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Wishlist gagal diperbarui.");
        return;
      }

      const data = await res.json();
      setWishlisted(data.wishlisted);
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex justify-center">
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        aria-label={wishlisted ? "Hapus dari wishlist" : "Tambah ke wishlist"}
        aria-pressed={wishlisted}
        className="flex h-11 w-11 items-center justify-center rounded-[3px] border bg-white transition-colors hover:border-[var(--ink)] disabled:opacity-50"
        style={{
          borderColor: wishlisted ? "var(--stamp-red)" : "var(--line)",
          color: wishlisted ? "var(--stamp-red)" : "var(--gray)",
        }}
      >
        <Heart size={19} fill={wishlisted ? "currentColor" : "none"} />
      </button>
      {error && (
        <p
          role="alert"
          className="absolute right-0 top-full z-10 mt-1 w-48 rounded border bg-white p-2 text-xs shadow"
          style={{ borderColor: "var(--line)", color: "var(--stamp-red)" }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
