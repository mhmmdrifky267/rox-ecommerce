"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MessageCircle } from "lucide-react";

export function ChatStartButton({
  sellerId,
  productId,
  className,
}: {
  sellerId: string;
  productId?: string;
  className?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function startChat() {
    setLoading(true);
    const res = await fetch("/api/chat/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sellerId, productId }),
    });
    setLoading(false);

    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) {
      const data = await res.json();
      alert(data.error ?? "Gagal memulai percakapan");
      return;
    }

    const conversation = await res.json();
    router.push(`/chat/${conversation.id}`);
  }

  return (
    <button
      type="button"
      onClick={startChat}
      disabled={loading}
      className={className ?? "flex items-center gap-2 rounded-md border px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"}
    >
      <MessageCircle className="h-4 w-4" />
      {loading ? "Membuka..." : "Chat Penjual"}
    </button>
  );
}
