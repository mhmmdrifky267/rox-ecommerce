// app/(seller)/dashboard/profile/page.tsx

"use client";

import { useEffect, useState } from "react";

type StoreProfile = {
  storeName: string;
  description: string | null;
  storeAddress: string | null;
  storeCity: string | null;
  storePostalCode: string | null;
};

export default function SellerProfilePage() {
  const [form, setForm] = useState({
    storeName: "",
    description: "",
    storeAddress: "",
    storeCity: "",
    storePostalCode: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const res = await fetch("/api/seller/profile");
      if (res.ok) {
        const data: StoreProfile = await res.json();
        setForm({
          storeName: data.storeName ?? "",
          description: data.description ?? "",
          storeAddress: data.storeAddress ?? "",
          storeCity: data.storeCity ?? "",
          storePostalCode: data.storePostalCode ?? "",
        });
      }
      setLoading(false);
    }
    loadProfile();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setSaving(true);

    const res = await fetch("/api/seller/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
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

    setSuccess(true);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--gray)" }}>
          Memuat profil toko...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="section-title mb-4">
        <span>Profil Toko</span>
      </div>
      <p className="mb-6 text-[13.5px]" style={{ color: "var(--gray)" }}>
        Lengkapi alamat toko kamu — dipakai untuk menghitung ongkos kirim ke pembeli.
        Tanpa ini, produk kamu tidak bisa dibeli.
      </p>

      <form
        onSubmit={handleSubmit}
        className="rounded-md border p-5 sm:p-6"
        style={{ background: "var(--paper)", borderColor: "var(--line)" }}
      >
        <div className="field">
          <label>Nama Toko</label>
          <input
            required
            value={form.storeName}
            onChange={(e) => setForm({ ...form, storeName: e.target.value })}
          />
        </div>

        <div className="field">
          <label>Deskripsi Toko</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="field">
          <label>Alamat Lengkap Gudang / Toko</label>
          <textarea
            required
            rows={2}
            value={form.storeAddress}
            onChange={(e) => setForm({ ...form, storeAddress: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <div className="field">
            <label>Kota</label>
            <input
              required
              value={form.storeCity}
              onChange={(e) => setForm({ ...form, storeCity: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Kode Pos</label>
            <input
              required
              placeholder="cth. 40123"
              value={form.storePostalCode}
              onChange={(e) =>
                setForm({ ...form, storePostalCode: e.target.value })
              }
            />
          </div>
        </div>

        {error && (
          <p className="mb-4 text-[13px]" style={{ color: "var(--stamp-red)" }}>
            {error}
          </p>
        )}
        {success && (
          <p className="mb-4 text-[13px] font-medium" style={{ color: "var(--moss)" }}>
            ✓ Profil toko tersimpan!
          </p>
        )}

        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? "Menyimpan..." : "Simpan Profil Toko"}
        </button>
      </form>
    </div>
  );
}
