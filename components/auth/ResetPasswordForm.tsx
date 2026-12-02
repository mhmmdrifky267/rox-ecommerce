"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ResetPasswordForm({
  token,
  enabled,
}: {
  token: string;
  enabled: boolean;
}) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) window.history.replaceState(null, "", "/reset-password");
  }, [token]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);

    if (password !== confirmPassword) {
      setError("Konfirmasi sandi tidak sama.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Tautan reset tidak valid atau sudah kedaluwarsa.");
        return;
      }

      setMessage(data.message);
      setPassword("");
      setConfirmPassword("");
    } catch {
      setError("Permintaan tidak dapat diproses. Coba lagi nanti.");
    } finally {
      setLoading(false);
    }
  }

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

        <h1 className="font-display mb-1 text-[24px] font-extrabold">Buat sandi baru</h1>
        <p className="mb-6 text-[13px]" style={{ color: "var(--gray)" }}>
          Gunakan sandi minimal 8 karakter.
        </p>

        {!enabled ? (
          <p role="status" className="text-[13px]" style={{ color: "var(--gray)" }}>
            Fitur lupa sandi masih dalam tahap pengembangan dan belum dapat digunakan.
          </p>
        ) : !token ? (
          <p role="alert" className="text-[13px]" style={{ color: "var(--stamp-red)" }}>
            Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="password">Sandi baru</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="confirmPassword">Ulangi sandi baru</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </div>

            {message && (
              <p role="status" className="mb-4 text-[12.5px]" style={{ color: "var(--stamp-blue)" }}>
                {message}{" "}
                <Link href="/login" className="font-bold underline">
                  Masuk
                </Link>
              </p>
            )}
            {error && (
              <p role="alert" className="mb-4 text-[12.5px]" style={{ color: "var(--stamp-red)" }}>
                {error}
              </p>
            )}

            <button type="submit" disabled={loading || !!message} className="btn btn-primary w-full">
              {loading ? "Menyimpan..." : "Simpan sandi baru"}
            </button>
          </form>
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
