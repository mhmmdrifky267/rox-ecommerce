// components/layout/Footer.tsx

import Link from "next/link";

export function Footer() {
  return (
    <footer
      className="mt-14 hidden border-t md:block"
      style={{
        background: "var(--paper)",
        borderColor: "var(--line)",
      }}
    >
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8 lg:py-12">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="wordmark">
              <span className="mark" aria-hidden="true">R</span>
              <span>
                R.O.X.
                <small>MANIFEST FASHION ARCHIVE</small>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed" style={{ color: "var(--gray)" }}>
              Marketplace fashion independen dengan kurasi terstruktur — dikirim dengan
              rincian ongkir transparan dan manifest pesanan yang jelas.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <span className="stamp">Edisi 004</span>
              <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--gray)" }}>
                Kurasi Lokal · Pengiriman Nasional
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 md:col-span-7">
            <div>
              <p
                className="font-mono mb-3 text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: "var(--gray)" }}
              >
                Eksplorasi
              </p>
              <ul className="space-y-2 text-[13px]">
                <li>
                  <Link href="/products" className="hover:underline">
                    Semua Produk
                  </Link>
                </li>
                <li>
                  <Link href="/products?promo=1" className="hover:underline">
                    Sedang Diskon
                  </Link>
                </li>
                <li>
                  <Link href="/wishlist" className="hover:underline">
                    Wishlist
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:underline">
                    Keranjang
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p
                className="font-mono mb-3 text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: "var(--gray)" }}
              >
                Akun &amp; Pesanan
              </p>
              <ul className="space-y-2 text-[13px]">
                <li>
                  <Link href="/profile" className="hover:underline">
                    Profil Saya
                  </Link>
                </li>
                <li>
                  <Link href="/orders" className="hover:underline">
                    Lacak Pesanan
                  </Link>
                </li>
                <li>
                  <Link href="/chat" className="hover:underline">
                    Pesan
                  </Link>
                </li>
                <li>
                  <Link href="/notifications" className="hover:underline">
                    Notifikasi
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p
                className="font-mono mb-3 text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: "var(--gray)" }}
              >
                Penjual
              </p>
              <ul className="space-y-2 text-[13px]">
                <li>
                  <Link href="/dashboard" className="hover:underline">
                    Dashboard Toko
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/products" className="hover:underline">
                    Kelola Produk
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/orders" className="hover:underline">
                    Pesanan Masuk
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/profile" className="hover:underline">
                    Profil Toko
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <hr className="divider-dash my-8" />

        <div
          className="font-mono flex flex-wrap items-center justify-between gap-3 text-[10.5px] uppercase tracking-wider"
          style={{ color: "var(--gray)" }}
        >
          <span>R.O.X. · Marketplace Fashion</span>
          <span>Pembayaran Midtrans · Tarif Kurir Biteship</span>
        </div>
      </div>
    </footer>
  );
}
