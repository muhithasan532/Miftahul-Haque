import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { Badge, Empty, PageHeader } from "@/components/admin/ui";
import { STATUS_LABEL, STATUS_TONE } from "@/lib/message-status";

export default async function MessagesPage() {
  const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
  return (
    <>
      <PageHeader title="Contact Messages" description="Project inquiries submitted through the contact form." />
      {rows.length === 0 ? (
        <Empty title="No messages yet">New inquiries from the contact form will appear here.</Empty>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {rows.map((m) => (
            <li key={m.id}>
              <Link href={`/admin/messages/${m.id}`} className="flex items-start gap-4 p-4 transition-colors hover:bg-paper">
                <span aria-label={m.isRead ? "Read" : "Unread"} className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${m.isRead ? "bg-transparent ring-1 ring-[#cfcec7]" : "bg-accent"}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className={`${m.isRead ? "font-medium" : "font-semibold"}`}>{m.name}</span>
                    <span className="truncate text-sm text-muted">{m.email}</span>
                  </div>
                  <p className="mt-1 truncate text-sm text-muted">{m.projectType} — {m.message}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <Badge tone={STATUS_TONE[m.status] ?? "neutral"}>{STATUS_LABEL[m.status] ?? m.status}</Badge>
                  <time dateTime={m.createdAt.toISOString()} className="text-xs text-muted">{m.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</time>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
