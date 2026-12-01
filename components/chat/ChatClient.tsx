"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Send } from "lucide-react";

type Conversation = {
  id: string;
  buyer: { id: string; name: string; avatar: string | null };
  seller: { id: string; storeName: string; storeLogo: string | null };
  product: { id: string; name: string; slug: string; images: { url: string }[] } | null;
  messages: { id: string; body: string; senderId: string; readAt: string | null; createdAt: string }[];
};

type Message = {
  id: string;
  body: string;
  senderId: string;
  createdAt: string;
  sender: { id: string; name: string; avatar: string | null };
};

export function ChatClient({ conversationId }: { conversationId?: string }) {
  const { data: session } = useSession();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function loadConversations() {
    const res = await fetch("/api/chat/conversations");
    if (res.ok) {
      const data = await res.json();
      setConversations(data.conversations);
    }
  }

  async function loadMessages(id: string) {
    const res = await fetch(`/api/chat/conversations/${id}/messages`);
    if (res.ok) {
      const data = await res.json();
      setConversation(data.conversation);
      setMessages(data.messages);
    }
  }

  useEffect(() => {
    async function initialLoad() {
      await loadConversations();
      if (conversationId) await loadMessages(conversationId);
      setLoading(false);
    }
    initialLoad();
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId) return;
    const timer = window.setInterval(() => loadMessages(conversationId), 3000);
    return () => window.clearInterval(timer);
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(event: React.FormEvent) {
    event.preventDefault();
    if (!conversationId || !text.trim()) return;
    setSending(true);
    const res = await fetch(`/api/chat/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text }),
    });
    setSending(false);
    if (res.ok) {
      setText("");
      await loadMessages(conversationId);
      await loadConversations();
    }
  }

  if (loading) return <div className="py-10 text-center text-sm text-gray-500">Memuat percakapan...</div>;

  return (
    <div className="mx-auto grid max-w-5xl gap-4 px-4 py-6 sm:px-6 lg:grid-cols-[300px_1fr]">
      <aside className="rounded-md border bg-white">
        <div className="border-b px-4 py-3 font-semibold">Percakapan</div>
        {conversations.length === 0 ? (
          <p className="px-4 py-6 text-sm text-gray-500">Belum ada percakapan.</p>
        ) : (
          <div className="divide-y">
            {conversations.map((item) => {
              const title = session?.user.role === "SELLER" ? item.buyer.name : item.seller.storeName;
              const last = item.messages[0];
              const active = item.id === conversationId;
              return (
                <Link
                  key={item.id}
                  href={`/chat/${item.id}`}
                  className="block px-4 py-3"
                  style={{ background: active ? "var(--paper)" : "#fff" }}
                >
                  <p className="truncate text-sm font-semibold">{title}</p>
                  {item.product && (
                    <p className="truncate text-[11px] text-gray-400">{item.product.name}</p>
                  )}
                  <p className="mt-1 truncate text-xs text-gray-500">{last?.body ?? "Mulai percakapan"}</p>
                </Link>
              );
            })}
          </div>
        )}
      </aside>

      <section className="flex min-h-[560px] flex-col overflow-hidden rounded-md border bg-white">
        {!conversationId ? (
          <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-gray-500">
            Pilih percakapan untuk mulai mengirim pesan.
          </div>
        ) : (
          <>
            <div className="border-b px-4 py-3">
              <p className="font-semibold">
                {conversation
                  ? session?.user.role === "SELLER"
                    ? conversation.buyer.name
                    : conversation.seller.storeName
                  : "Memuat..."}
              </p>
              {conversation?.product && (
                <Link href={`/products/${conversation.product.slug}`} className="text-xs text-gray-500 hover:underline">
                  Membahas: {conversation.product.name}
                </Link>
              )}
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50 p-4">
              {messages.length === 0 ? (
                <p className="py-10 text-center text-sm text-gray-400">Belum ada pesan.</p>
              ) : (
                messages.map((message) => {
                  const mine = message.senderId === session?.user.id;
                  return (
                    <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className="max-w-[78%] rounded-md px-3 py-2 text-sm"
                        style={{
                          background: mine ? "var(--ink)" : "#fff",
                          color: mine ? "#fff" : "var(--ink)",
                          border: mine ? "none" : "1px solid var(--line)",
                        }}
                      >
                        <p className="whitespace-pre-wrap break-words">{message.body}</p>
                        <p className={`mt-1 text-[9px] ${mine ? "text-white/60" : "text-gray-400"}`}>
                          {new Date(message.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={sendMessage} className="flex gap-2 border-t p-3">
              <input
                value={text}
                onChange={(event) => setText(event.target.value)}
                maxLength={2000}
                placeholder="Tulis pesan..."
                className="min-w-0 flex-1 rounded-md border px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={sending || !text.trim()}
                className="flex h-10 w-10 items-center justify-center rounded-md bg-black text-white disabled:opacity-50"
                aria-label="Kirim pesan"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
