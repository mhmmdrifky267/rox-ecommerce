// components/address/AddressManager.tsx
"use client";

import { useState } from "react";
import { AddressForm } from "./AddressForm";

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

export function AddressManager({
  initialAddresses,
}: {
  initialAddresses: Address[];
}) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [formMode, setFormMode] = useState<"add" | string | null>(null);

  async function refetch() {
    const res = await fetch("/api/addresses");
    if (res.ok) setAddresses(await res.json());
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin hapus alamat ini?")) return;
    const res = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    if (res.ok) refetch();
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--gray)" }}>
          {addresses.length} alamat tersimpan
        </p>
        {formMode === null && (
          <button
            onClick={() => setFormMode("add")}
            className="tag tag-blue"
            style={{ paddingLeft: "12px" }}
          >
            + Tambah Alamat
          </button>
        )}
      </div>

      {formMode === "add" && (
        <div
          className="mb-4 rounded-sm border p-4"
          style={{ borderColor: "var(--line)", background: "#fff" }}
        >
          <AddressForm
            onSuccess={() => {
              setFormMode(null);
              refetch();
            }}
            onCancel={() => setFormMode(null)}
          />
        </div>
      )}

      <div className="space-y-3">
        {addresses.map((address) =>
          formMode === address.id ? (
            <div
              key={address.id}
              className="rounded-sm border p-4"
              style={{ borderColor: "var(--line)", background: "#fff" }}
            >
              <AddressForm
                initialData={address}
                onSuccess={() => {
                  setFormMode(null);
                  refetch();
                }}
                onCancel={() => setFormMode(null)}
              />
            </div>
          ) : (
            <div
              key={address.id}
              className="rounded-sm border p-3.5"
              style={{ borderColor: "var(--line)", background: "#fff" }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-[13.5px] font-semibold">{address.label}</p>
                    {address.isDefault && (
                      <span
                        className="font-mono rounded-[2px] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white"
                        style={{ background: "var(--ink)" }}
                      >
                        Utama
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px]">
                    {address.recipient} · {address.phone}
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-snug" style={{ color: "var(--gray)" }}>
                    {address.fullAddress}, {address.city} {address.postalCode}
                  </p>
                </div>

                <div className="font-mono flex shrink-0 gap-3 text-[11px] uppercase">
                  <button
                    onClick={() => setFormMode(address.id)}
                    style={{ color: "var(--stamp-blue)" }}
                    className="hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(address.id)}
                    style={{ color: "var(--stamp-red)" }}
                    className="hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          )
        )}

        {addresses.length === 0 && formMode !== "add" && (
          <p
            className="rounded-sm border border-dashed py-6 text-center text-[13px]"
            style={{ borderColor: "var(--line)", color: "var(--gray)" }}
          >
            Belum ada alamat tersimpan.
          </p>
        )}
      </div>
    </div>
  );
}
