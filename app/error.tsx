// app/error.tsx

"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <span className="stamp mb-4">Error</span>
      <h1 className="font-display text-3xl font-black tracking-tight">Terjadi Kesalahan</h1>
      <p className="mt-2 text-sm" style={{ color: "var(--gray)" }}>
        Maaf, ada yang tidak beres. Coba muat ulang halaman ini.
      </p>
      <button onClick={reset} className="btn btn-primary mt-6">
        Coba Lagi
      </button>
    </div>
  );
}
