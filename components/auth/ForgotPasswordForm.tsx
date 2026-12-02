"use client";

import { useState } from "react";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Permintaan tidak dapat diproses. Coba lagi nanti.");
        return;
      }

      setMessage(data.message);
    } catch {
      setError("Permintaan tidak dapat diproses. Coba lagi nanti.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="nama@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      {message && (
        <p role="status" className="mb-4 text-[12.5px]" style={{ color: "var(--stamp-blue)" }}>
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mb-4 text-[12.5px]" style={{ color: "var(--stamp-red)" }}>
          {error}
        </p>
      )}

      <button type="submit" disabled={loading} className="btn btn-primary w-full">
        {loading ? "Mengirim..." : "Kirim tautan reset"}
      </button>
    </form>
  );
}
