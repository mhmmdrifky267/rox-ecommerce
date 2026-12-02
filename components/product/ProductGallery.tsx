// components/product/ProductGallery.tsx
"use client";

import { useState } from "react";

type ProductGalleryProps = {
  images: { id: string; url: string }[];
  productName: string;
};

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex];

  if (images.length === 0) {
    return (
      <div
        className="flex aspect-4/5 items-center justify-center rounded-md border font-mono text-xs uppercase tracking-wider"
        style={{ borderColor: "var(--line)", background: "var(--muted)", color: "var(--gray)" }}
      >
        Tidak ada gambar
      </div>
    );
  }

  return (
    <div className={images.length > 1 ? "lg:grid lg:grid-cols-[76px_1fr] lg:gap-4" : ""}>
      {/* Thumbnails vertikal di desktop (lg+), horizontal di bawah gambar pada mobile/tablet */}
      {images.length > 1 && (
        <div className="order-2 mt-3 flex gap-2.5 overflow-x-auto pb-1 lg:order-1 lg:mt-0 lg:flex-col lg:overflow-visible lg:pb-0">
          {images.map((image, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={image.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Lihat gambar ${index + 1}`}
                className="h-16 w-16 shrink-0 overflow-hidden rounded-[4px] border transition-all lg:h-20 lg:w-full"
                style={{
                  borderColor: active ? "var(--ink)" : "var(--line)",
                  boxShadow: active ? "0 0 0 1px var(--ink)" : "none",
                  opacity: active ? 1 : 0.72,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={`${productName} ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      <div
        className="relative order-1 aspect-4/5 overflow-hidden rounded-md border bg-white lg:order-2"
        style={{ borderColor: "var(--line)" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeImage.url}
          alt={productName}
          className="h-full w-full object-cover"
        />
        {images.length > 1 && (
          <span
            className="font-mono absolute bottom-3 right-3 rounded-[2px] px-2 py-1 text-[10px] font-semibold tracking-wider text-white"
            style={{ background: "rgba(22, 23, 26, 0.78)" }}
          >
            {String(activeIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
          </span>
        )}
      </div>
    </div>
  );
}
