// app/api/shipping/rates/route.ts
//
// Dipanggil dari halaman checkout dengan body:
// { addressId, sellerId, items: [{ name, value, weight, quantity }] }
//
// Ongkir dihitung PER TOKO (cart bisa berisi produk dari banyak toko).
//
// Strategi: coba Biteship (ongkir asli) dulu. Kalau gagal — misal saldo
// Biteship habis, API down, atau toko belum isi kode pos — jangan bikin
// checkout buntu: kembalikan ONGKIR ESTIMASI dengan penanda estimated: true
// supaya UI bisa memberi label yang jujur ke pembeli.

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getShippingRates, type ShippingItem, type CourierRate } from "@/lib/biteship";

type RateWithFlag = CourierRate & { estimated?: boolean };

// Tarif estimasi: dasar per kg, beda untuk satu kota vs antar kota.
// Angka ini perkiraan kasar — bukan tarif resmi kurir manapun.
function estimateRates(
  items: ShippingItem[],
  sameCity: boolean
): RateWithFlag[] {
  const totalGrams = items.reduce((sum, i) => sum + i.weight * i.quantity, 0);
  const kg = Math.max(1, Math.ceil(totalGrams / 1000));

  const perKg = sameCity ? 8000 : 14000;
  const base = sameCity ? 4000 : 6000;

  const make = (
    courier: string,
    service: string,
    duration: string,
    factor: number
  ): RateWithFlag => ({
    courier_name: courier,
    courier_service_name: service,
    duration,
    price: Math.round((base + perKg * kg) * factor / 500) * 500,
    estimated: true,
  });

  return [
    make("jne", "Reguler (estimasi)", sameCity ? "1-2 hari" : "2-4 hari", 1),
    make("jnt", "Ekonomi (estimasi)", sameCity ? "1-3 hari" : "3-5 hari", 0.9),
    make("sicepat", "Best (estimasi)", sameCity ? "1 hari" : "1-2 hari", 1.4),
  ];
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const { addressId, sellerId, items } = (await request.json()) as {
    addressId: string;
    sellerId: string;
    items: ShippingItem[];
  };

  if (!addressId || !sellerId || !items?.length) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  }

  const address = await prisma.address.findFirst({
    where: { id: addressId, userId: session.user.id },
  });
  if (!address) {
    return NextResponse.json({ error: "Alamat tidak ditemukan" }, { status: 404 });
  }

  const seller = await prisma.seller.findUnique({ where: { id: sellerId } });
  if (!seller) {
    return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });
  }

  const sameCity =
    !!seller.storeCity &&
    seller.storeCity.trim().toLowerCase() === address.city.trim().toLowerCase();

  // Toko belum isi kode pos → tidak bisa panggil Biteship, langsung estimasi
  if (!seller.storePostalCode) {
    console.warn(`Seller ${sellerId} belum punya kode pos, pakai ongkir estimasi`);
    return NextResponse.json(estimateRates(items, sameCity));
  }

  try {
    const rates = await getShippingRates({
      originPostalCode: seller.storePostalCode,
      destinationPostalCode: address.postalCode,
      items,
    });

    if (!rates || rates.length === 0) {
      return NextResponse.json(estimateRates(items, sameCity));
    }
    return NextResponse.json(rates);
  } catch (error) {
    // Penyebab umum: saldo Biteship habis, API key salah, atau layanan down.
    // Detail error di-log di server, pembeli tetap dapat opsi estimasi.
    console.error("Biteship gagal, pakai ongkir estimasi:", (error as Error).message);
    return NextResponse.json(estimateRates(items, sameCity));
  }
}