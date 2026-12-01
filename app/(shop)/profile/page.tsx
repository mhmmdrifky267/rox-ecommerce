// app/(shop)/profile/page.tsx

import { auth } from "@/auth";
import { getAddresses } from "@/services/address.service";
import { AddressManager } from "@/components/address/AddressManager";
import { AccountNav } from "@/components/account/AccountNav";
import Link from "next/link";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <AccountNav />
        <section className="rounded-md border p-6 text-center">
          <h1 className="font-display text-2xl font-extrabold">Profil Saya</h1>
          <p className="mt-3 text-sm" style={{ color: "var(--gray)" }}>
            Silakan masuk terlebih dahulu untuk melihat dan mengelola profil Anda.
          </p>
          <Link href="/login" className="btn btn-primary mt-6">
            Masuk
          </Link>
        </section>
      </div>
    );
  }

  const addresses = await getAddresses(session.user.id);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <AccountNav />
      <h1 className="mb-6 text-2xl font-bold">Profil Saya</h1>

      {/* ---- Info akun (read-only dulu; edit nama/foto bisa ditambah nanti) ---- */}
      <div className="mb-8 rounded-md border p-4">
        <p className="text-sm text-gray-500">Nama</p>
        <p className="font-medium">{session.user.name}</p>

        <p className="mt-3 text-sm text-gray-500">Email</p>
        <p className="font-medium">{session.user.email}</p>

        <p className="mt-3 text-sm text-gray-500">Tipe Akun</p>
        <p className="font-medium">
          {session.user.role === "SELLER" ? "Penjual" : "Pembeli"}
        </p>
      </div>

      {/* ---- Manajemen alamat ---- */}
      <AddressManager initialAddresses={addresses} />
    </div>
  );
}