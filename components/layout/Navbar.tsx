// components/layout/Navbar.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/cart.store";
import { logoutToHome } from "@/lib/auth-client";
import {
  ShoppingBag,
  Heart,
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Home,
  UserRound,
  Search,
  MessageCircle,
} from "lucide-react";

export function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const showNavbarSearch = pathname !== "/products";
  const totalItems = useCartStore((state) => state.totalItems);
  const fetchCart = useCartStore((state) => state.fetchCart);

  const [profileOpen, setProfileOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [chatUnread, setChatUnread] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (session?.user) fetchCart();
  }, [session?.user, fetchCart]);

  // Jumlah notifikasi belum dibaca; dimuat ulang tiap pindah halaman supaya
  // badge langsung hilang setelah user membuka halaman notifikasi.
  useEffect(() => {
    if (!session?.user) return;
    async function loadUnread() {
      const res = await fetch("/api/notifications");
      if (res.ok) setUnread((await res.json()).unread);
    }
    loadUnread();
  }, [session?.user, pathname]);

  useEffect(() => {
    if (!session?.user) return;
    async function loadChatUnread() {
      const res = await fetch("/api/chat/conversations");
      if (res.ok) setChatUnread((await res.json()).unread);
    }
    loadChatUnread();
  }, [session?.user, pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
    <header
      className="sticky top-0 z-40"
      style={{
        background: "color-mix(in srgb, var(--paper) 94%, transparent)",
        borderBottom: "1px solid var(--line)",
        backdropFilter: "blur(14px)",
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <Link href="/" className="wordmark hidden shrink-0 text-base sm:flex sm:text-xl">
          R.O.X.
        </Link>

        <nav className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-5">
          {showNavbarSearch && (
            <>
              <Link
                href="/products"
                className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border px-3 text-[13px] md:hidden"
                style={{ borderColor: "var(--line)", color: "var(--gray)", background: "#fff" }}
                aria-label="Cari produk"
              >
                <Search className="h-5 w-5 shrink-0" />
                <span className="truncate">Cari produk fashion...</span>
              </Link>
              <Link
                href="/products"
                className="hidden h-10 min-w-0 max-w-lg flex-1 items-center gap-2 rounded-full border px-4 text-[13px] md:flex"
                style={{ borderColor: "var(--line)", color: "var(--gray)", background: "#fff" }}
              >
                <Search className="h-4 w-4" />
                Cari produk, kategori, atau toko
              </Link>
            </>
          )}
          <Link
            href="/products"
            className="hidden text-[13px] font-medium md:inline"
            style={{ color: "var(--ink)" }}
          >
            Produk
          </Link>

          {session?.user ? (
            <>
              <Link href="/chat" className="icon-btn md:hidden" aria-label="Pesan">
                <MessageCircle className="h-5 w-5" strokeWidth={1.8} />
                {chatUnread > 0 && <span className="badge-dot">{chatUnread > 9 ? "9+" : chatUnread}</span>}
              </Link>

              <Link href="/chat" className="icon-btn hidden md:flex" aria-label="Pesan">
                <MessageCircle className="h-4.5 w-4.5" strokeWidth={1.8} />
                {chatUnread > 0 && <span className="badge-dot">{chatUnread > 9 ? "9+" : chatUnread}</span>}
              </Link>

              <Link href="/notifications" className="icon-btn hidden md:flex" aria-label="Notifikasi">
                <Bell className="h-4.5 w-4.5" strokeWidth={1.8} />
                {unread > 0 && <span className="badge-dot">{unread > 9 ? "9+" : unread}</span>}
              </Link>

              <Link href="/cart" className="icon-btn" aria-label="Keranjang">
                <ShoppingBag className="h-4.5 w-4.5" strokeWidth={1.8} />
                {totalItems > 0 && <span className="badge-dot">{totalItems}</span>}
              </Link>

              <div className="relative hidden md:block" ref={dropdownRef}>
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex h-9 items-center gap-2 rounded-full border px-3 text-[12px]"
                  style={{ borderColor: "var(--line)", background: "#fff" }}
                >
                  <span className="max-w-28 truncate">{session.user.name}</span>
                  <ChevronDown className="h-3 w-3" />
                </button>

                {profileOpen && (
                  <div
                    className="absolute right-0 top-10 w-48 py-1"
                    style={{
                      background: "var(--paper)",
                      border: "1px solid var(--line)",
                      borderRadius: "4px",
                      boxShadow: "0 8px 24px -8px rgba(0,0,0,0.2)",
                    }}
                  >
                    <Link
                      href="/profile"
                      className="block px-4 py-2 text-[13px] hover:bg-black/5"
                      onClick={() => setProfileOpen(false)}
                    >
                      Profil Saya
                    </Link>
                    <Link
                      href="/orders"
                      className="block px-4 py-2 text-[13px] hover:bg-black/5"
                      onClick={() => setProfileOpen(false)}
                    >
                      Pesanan Saya
                    </Link>
                    <Link
                      href="/chat"
                      className="block px-4 py-2 text-[13px] hover:bg-black/5"
                      onClick={() => setProfileOpen(false)}
                    >
                      Pesan
                    </Link>

                    {session.user.role === "SELLER" && (
                      <>
                        <hr className="divider-dash" style={{ margin: "4px 0" }} />
                        <Link
                          href="/dashboard"
                          className="flex items-center gap-2 px-4 py-2 text-[13px] hover:bg-black/5"
                          onClick={() => setProfileOpen(false)}
                        >
                          <LayoutDashboard className="h-3.5 w-3.5" />
                          Dashboard Toko
                        </Link>
                        <Link
                          href="/dashboard/profile"
                          className="block px-4 py-2 text-[13px] hover:bg-black/5"
                          onClick={() => setProfileOpen(false)}
                        >
                          Profil Toko
                        </Link>
                      </>
                    )}

                    <hr className="divider-dash" style={{ margin: "4px 0" }} />
                    <button
                      onClick={logoutToHome}
                      className="flex w-full items-center gap-2 px-4 py-2 text-left text-[13px]"
                      style={{ color: "var(--stamp-red)" }}
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/cart" className="icon-btn md:hidden" aria-label="Keranjang">
                <ShoppingBag className="h-5 w-5" strokeWidth={1.8} />
                {totalItems > 0 && <span className="badge-dot">{totalItems}</span>}
              </Link>
              <Link href="/login" className="hidden text-[13px] font-medium sm:inline">
                Masuk
              </Link>
              <Link href="/register" className="tag hidden sm:inline-flex">
                Daftar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>

      <nav
        className="fixed inset-x-0 bottom-0 z-50 grid h-17 grid-cols-4 border-t px-1 pb-[env(safe-area-inset-bottom)] md:hidden"
        style={{ background: "rgba(253,252,250,.97)", borderColor: "var(--line)", backdropFilter: "blur(16px)" }}
        aria-label="Navigasi utama"
      >
        {[
          { href: "/", label: "Beranda", icon: Home },
          { href: "/wishlist", label: "Wishlist", icon: Heart },
          { href: "/notifications", label: "Notifikasi", icon: Bell, badge: unread },
          { href: "/profile", label: "Profil", icon: UserRound },
        ].map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="relative flex flex-col items-center justify-center gap-1 text-[9.5px]"
              style={{ color: active ? "var(--ink)" : "var(--gray)" }}
            >
              {active && <span className="absolute top-0 h-0.5 w-7 rounded-full" style={{ background: "var(--stamp-red)" }} />}
              <span className="relative">
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.7} />
                {"badge" in item && item.badge != null && item.badge > 0 && (
                  <span className="badge-dot -right-3 -top-1.75">{item.badge > 9 ? "9+" : item.badge}</span>
                )}
              </span>
              <span className={active ? "font-semibold" : ""}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}