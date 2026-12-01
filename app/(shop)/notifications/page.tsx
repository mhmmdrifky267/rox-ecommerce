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
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <AccountNav />

      <div className="section-title mb-4">
        <span>Notifikasi</span>
        {hasUnread && <MarkAllReadButton />}
      </div>

      {notifications.length === 0 ? (
        <div
          className="flex flex-col items-center gap-3 py-14 text-center"
          style={{ border: "1px dashed var(--line)", borderRadius: "4px" }}
        >
          <span className="stamp">Kosong</span>
          <p className="text-[13px]" style={{ color: "var(--gray)" }}>
            Belum ada notifikasi.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const content = (
              <div
                className="flex gap-3 p-3"
                style={{
                  border: "1px solid var(--line)",
                  borderRadius: "4px",
                  background: n.isRead ? "#fff" : "var(--paper)",
                  borderLeft: n.isRead ? "1px solid var(--line)" : "3px solid var(--stamp-red)",
                }}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold">{n.title}</p>
                  <p className="text-[12.5px]" style={{ color: "var(--gray)" }}>
                    {n.body}
                  </p>
                  <p className="mt-1 font-mono text-[10px]" style={{ color: "var(--gray)" }}>
                    {new Date(n.createdAt).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
              </div>
            );

            return n.href ? (
              <Link key={n.id} href={n.href} className="block">
                {content}
              </Link>
            ) : (
              <div key={n.id}>{content}</div>
            );
          })}
        </div>
      )}
    </div>
  );
}
