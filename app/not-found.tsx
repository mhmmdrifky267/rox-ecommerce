// app/not-found.tsx

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <span className="stamp mb-4">404 · Tidak Ditemukan</span>
      <h1 className="font-display text-4xl font-black tracking-tight">Halaman Tidak Ada</h1>
      <p className="mt-2 text-sm" style={{ color: "var(--gray)" }}>
        Tautan yang kamu tuju tidak tersedia atau sudah dipindahkan.
      </p>
      <Link href="/" className="btn btn-primary mt-6">
        Kembali ke Beranda
      </Link>
    </div>
  );
}
