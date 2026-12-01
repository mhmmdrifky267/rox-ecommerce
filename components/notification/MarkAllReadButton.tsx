// components/notification/MarkAllReadButton.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function MarkAllReadButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    await fetch("/api/notifications", { method: "POST" });
    setLoading(false);
    router.refresh();
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="font-mono text-[10px] uppercase"
      style={{ color: "var(--stamp-blue)" }}
    >
      {loading ? "..." : "Tandai semua dibaca"}
    </button>
  );
}