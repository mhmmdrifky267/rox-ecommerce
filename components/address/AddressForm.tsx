// components/address/AddressForm.tsx
"use client";

import { useState } from "react";

type Address = {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  fullAddress: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
};

type AddressFormProps = {
  initialData?: Address;
  onSuccess: () => void;
  onCancel: () => void;
};

export function AddressForm({
  initialData,
  onSuccess,
  onCancel,
}: AddressFormProps) {
  const [form, setForm] = useState({
    label: initialData?.label ?? "",
    recipient: initialData?.recipient ?? "",
    phone: initialData?.phone ?? "",
    fullAddress: initialData?.fullAddress ?? "",
    city: initialData?.city ?? "",
    postalCode: initialData?.postalCode ?? "",
    isDefault: initialData?.isDefault ?? false,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const url = initialData
      ? `/api/addresses/${initialData.id}`
      : "/api/addresses";
    const method = initialData ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(
        typeof data.error === "string"
          ? data.error
          : Object.values(data.error).flat().join(", ")
      );
      return;
    }

    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
        <div className="field">
          <label>Label</label>
          <input
            required
            placeholder="Rumah / Kantor"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
          />
        </div>
        <div className="field">
          <label>Nama Penerima</label>
          <input
            required
            value={form.recipient}
            onChange={(e) => setForm({ ...form, recipient: e.target.value })}
          />
        </div>
      </div>

      <div className="field">
        <label>No. Telepon</label>
        <input
          required
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>

      <div className="field">
        <label>Alamat Lengkap</label>
        <textarea
          required
          rows={3}
          value={form.fullAddress}
          onChange={(e) => setForm({ ...form, fullAddress: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-x-3">
        <div className="field">
          <label>Kota</label>
          <input
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
        </div>
        <div className="field">
          <label>Kode Pos</label>
          <input
            required
            value={form.postalCode}
            onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
          />
        </div>
      </div>

      <label className="mb-3 flex items-center gap-2 text-[13px]">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
        />
        Jadikan alamat utama
      </label>

      {error && (
        <p className="mb-3 text-[12.5px]" style={{ color: "var(--stamp-red)" }}>
          {error}
        </p>
      )}

      <div className="flex gap-2 pt-1">
        <button type="submit" disabled={loading} className="btn btn-primary py-2.5 px-4 text-[12px]">
          {loading ? "Menyimpan..." : "Simpan"}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-outline py-2.5 px-4 text-[12px]">
          Batal
        </button>
      </div>
    </form>
  );
}
