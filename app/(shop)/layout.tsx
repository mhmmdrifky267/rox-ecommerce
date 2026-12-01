// app/(shop)/layout.tsx

import { Navbar } from "@/components/layout/Navbar";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pb-20 md:pb-0">{children}</main>
    </div>
  );
}