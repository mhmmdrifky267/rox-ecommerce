import Link from "next/link";
import { connection } from "next/server";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export default async function ForgotPasswordPage() {
  await connection();
  const enabled = process.env.PASSWORD_RESET_ENABLED === "true";

  return (
    <div
      className="mx-auto flex min-h-[calc(100vh-64px)] max-w-sm flex-col justify-center px-6 py-10"
      style={{ background: "var(--canvas)" }}
    >
      <Link href="/" className="wordmark mb-8">
        R.O.X.
        <small>MARKETPLACE FASHION</small>
      </Link>

      <p className="font-display mb-1 text-[22px] font-extrabold">Lupa sandi?</p>
      {enabled ? (
        <>
          <p className="mb-6 text-[12.5px]" style={{ color: "var(--gray)" }}>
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
            background: "var(--paper)",
            color: "var(--gray)",
          }}
        >
          Fitur lupa sandi masih dalam tahap pengembangan dan belum dapat digunakan.
          Pengiriman email reset akan diaktifkan setelah layanan email siap.
        </p>
      )}

      <p className="mt-5 text-center text-[12.5px]" style={{ color: "var(--gray)" }}>
        <Link href="/login" className="font-bold" style={{ color: "var(--ink)" }}>
          Kembali ke halaman masuk
        </Link>
      </p>
    </div>
  );
}
