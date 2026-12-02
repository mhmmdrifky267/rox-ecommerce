import Link from "next/link";
import { connection } from "next/server";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export default async function ForgotPasswordPage() {
  await connection();
  const enabled = process.env.PASSWORD_RESET_ENABLED === "true";

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6"
      style={{ background: "var(--canvas)" }}
    >
      <div
        className="w-full max-w-md rounded-md px-2 py-6 sm:border sm:bg-[var(--paper)] sm:px-8 sm:py-9 sm:shadow-[var(--shadow-md)]"
        style={{ borderColor: "var(--line)" }}
      >
        <Link href="/" className="wordmark mb-7">
          <span className="mark" aria-hidden="true">R</span>
          <span>
            R.O.X.
            <small>MARKETPLACE FASHION</small>
          </span>
        </Link>

        <h1 className="font-display mb-1 text-[24px] font-extrabold">Lupa sandi?</h1>
        {enabled ? (
          <>
            <p className="mb-6 text-[13px]" style={{ color: "var(--gray)" }}>
              Masukkan email akunmu. Jika terdaftar, kami akan mengirim tautan untuk
              membuat sandi baru.
            </p>
            <ForgotPasswordForm />
          </>
        ) : (
          <p
            role="status"
            className="mt-3 rounded border p-4 text-[13px]"
            style={{
              borderColor: "var(--line)",
              background: "var(--canvas)",
              color: "var(--gray)",
            }}
          >
            Fitur lupa sandi masih dalam tahap pengembangan dan belum dapat digunakan.
            Pengiriman email reset akan diaktifkan setelah layanan email siap.
          </p>
        )}

        <p className="mt-6 text-center text-[12.5px]" style={{ color: "var(--gray)" }}>
          <Link href="/login" className="font-bold hover:underline" style={{ color: "var(--ink)" }}>
            Kembali ke halaman masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
