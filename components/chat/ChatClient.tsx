"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Send } from "lucide-react";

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

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--gray)" }}>
          Memuat percakapan...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="section-title mb-5">
        <span>Pesan</span>
        <span className="font-mono text-[11px] font-normal" style={{ color: "var(--gray)" }}>
          {conversations.length} percakapan
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-[280px_1fr] lg:grid-cols-[320px_1fr]">
        <aside
          className={`overflow-hidden rounded-md border ${conversationId ? "hidden md:block" : "block"}`}
          style={{ borderColor: "var(--line)", background: "var(--paper)" }}
        >
          <div
            className="font-mono border-b px-4 py-3 text-[10.5px] font-semibold uppercase tracking-[0.14em]"
            style={{ borderColor: "var(--line)", color: "var(--gray)" }}
          >
            Daftar Percakapan
          </div>
          {conversations.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm" style={{ color: "var(--gray)" }}>
              Belum ada percakapan.
            </p>
          ) : (
            <div className="divide-y" style={{ borderColor: "var(--line)" }}>
              {conversations.map((item) => {
                const title = session?.user.role === "SELLER" ? item.buyer.name : item.seller.storeName;
                const last = item.messages[0];
                const active = item.id === conversationId;
                return (
                  <Link
                    key={item.id}
                    href={`/chat/${item.id}`}
                    className="block px-4 py-3.5 transition-colors hover:bg-black/[0.02]"
                    style={{
                      background: active ? "#fff" : "transparent",
                      borderLeft: active ? "3px solid var(--stamp-red)" : "3px solid transparent",
                    }}
                  >
                    <p className="truncate text-[13.5px] font-semibold">{title}</p>
                    {item.product && (
                      <p className="font-mono mt-0.5 truncate text-[10.5px]" style={{ color: "var(--stamp-blue)" }}>
                        {item.product.name}
                      </p>
                    )}
                    <p className="mt-1 truncate text-xs" style={{ color: "var(--gray)" }}>
                      {last?.body ?? "Mulai percakapan"}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </aside>

        <section
          className={`flex h-[calc(100dvh-230px)] min-h-[440px] flex-col overflow-hidden rounded-md border bg-white md:h-[540px] lg:h-[600px] ${
            conversationId ? "flex" : "hidden md:flex"
          }`}
          style={{ borderColor: "var(--line)" }}
        >
          {!conversationId ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
              <MessageCircle className="h-8 w-8" style={{ color: "var(--line-strong)" }} />
              <p className="text-sm" style={{ color: "var(--gray)" }}>
                Pilih percakapan untuk mulai mengirim pesan.
              </p>
            </div>
          ) : (
            <>
              <div
                className="flex items-center gap-3 border-b px-4 py-3"
                style={{ borderColor: "var(--line)", background: "var(--paper)" }}
              >
                <Link
                  href="/chat"
                  aria-label="Kembali ke daftar percakapan"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border bg-white md:hidden"
                  style={{ borderColor: "var(--line)" }}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="font-display truncate text-[15px] font-extrabold">
                    {conversation
                      ? session?.user.role === "SELLER"
                        ? conversation.buyer.name
                        : conversation.seller.storeName
                      : "Memuat..."}
                  </p>
                  {conversation?.product && (
                    <Link
                      href={`/products/${conversation.product.slug}`}
                      className="font-mono text-[11px] hover:underline"
                      style={{ color: "var(--stamp-blue)" }}
                    >
                      Membahas: {conversation.product.name}
                    </Link>
                  )}
                </div>
              </div>

              <div
                className="flex-1 space-y-3 overflow-y-auto p-4"
                style={{ background: "var(--canvas)" }}
              >
                {messages.length === 0 ? (
                  <p className="py-10 text-center text-sm" style={{ color: "var(--gray)" }}>
                    Belum ada pesan.
                  </p>
                ) : (
                  messages.map((message) => {
                    const mine = message.senderId === session?.user.id;
                    return (
                      <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div
                          className="max-w-[78%] rounded-[4px] px-3.5 py-2.5 text-sm"
                          style={{
                            background: mine ? "var(--ink)" : "#fff",
                            color: mine ? "var(--paper)" : "var(--ink)",
                            border: mine ? "none" : "1px solid var(--line)",
                          }}
                        >
                          <p className="whitespace-pre-wrap break-words">{message.body}</p>
                          <p
                            className="font-mono mt-1 text-[9.5px]"
                            style={{ color: mine ? "rgba(253,252,250,0.6)" : "var(--gray)" }}
                          >
                            {new Date(message.createdAt).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={sendMessage}
                className="flex gap-2 border-t bg-white p-3"
                style={{ borderColor: "var(--line)" }}
              >
                <input
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  maxLength={2000}
                  placeholder="Tulis pesan..."
                  className="min-w-0 flex-1 rounded-[3px] border px-3 py-2 text-sm outline-none focus:border-[var(--ink)]"
                  style={{ borderColor: "var(--line)" }}
                />
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="btn btn-primary h-10 w-10 p-0"
                  aria-label="Kirim pesan"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
