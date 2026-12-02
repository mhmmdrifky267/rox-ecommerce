// app/(shop)/notifications/page.tsx

import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { getNotifications } from "@/services/notification.service";
import { AccountNav } from "@/components/account/AccountNav";
import { MarkAllReadButton } from "@/components/notification/MarkAllReadButton";

export default async function NotificationsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const notifications = await getNotifications(session.user.id);
  const hasUnread = notifications.some((n) => !n.isRead);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <AccountNav />

      <div className="section-title mb-5">
        <div className="flex items-baseline gap-3">
          <span>Notifikasi</span>
          <span className="font-mono text-[11px] font-normal" style={{ color: "var(--gray)" }}>
            {notifications.length} item
          </span>
        </div>
        {hasUnread && <MarkAllReadButton />}
      </div>

      {notifications.length === 0 ? (
        <div
          className="flex flex-col items-center gap-3 rounded-sm py-16 text-center"
          style={{ border: "1px dashed var(--line)", background: "var(--paper)" }}
        >
          <span className="stamp">Kosong</span>
          <p className="text-[13px]" style={{ color: "var(--gray)" }}>
            Belum ada notifikasi.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {notifications.map((n) => {
            const content = (
              <div
                className="flex h-full gap-3 p-4 transition-colors hover:border-[var(--line-strong)]"
                style={{
                  border: "1px solid var(--line)",
                  borderRadius: "4px",
                  background: n.isRead ? "#fff" : "var(--paper)",
                  borderLeft: n.isRead ? "1px solid var(--line)" : "3px solid var(--stamp-red)",
                }}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13.5px] font-semibold">{n.title}</p>
                    {!n.isRead && (
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ background: "var(--stamp-red)" }}
                      />
                    )}
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: "var(--gray)" }}>
                    {n.body}
                  </p>
                  <p className="font-mono mt-2 text-[10px]" style={{ color: "var(--gray)" }}>
                    {new Date(n.createdAt).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
              </div>
            );

            return n.href ? (
              <Link key={n.id} href={n.href} className="block h-full">
                {content}
              </Link>
            ) : (
              <div key={n.id} className="h-full">{content}</div>
            );
          })}
        </div>
      )}
    </div>
  );
}
