import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { deleteMessage, setMessageRead, setMessageStatus } from "../../../actions";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { STATUS_LABEL, STATUS_TONE } from "@/lib/message-status";

export default async function MessageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const mid = Number(id);
  if (!Number.isInteger(mid)) notFound();
  const [m] = await db.select().from(contactMessages).where(eq(contactMessages.id, mid));
  if (!m) notFound();
  if (!m.isRead) await db.update(contactMessages).set({ isRead: true }).where(eq(contactMessages.id, mid));

  return (
    <>
      <PageHeader
        title={m.name}
        description={`Received ${m.createdAt.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}`}
        actions={<Link href="/admin/messages" className="btn btn-ghost !min-h-10">← Inbox</Link>}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <Card>
          <dl className="mb-6 grid gap-4 sm:grid-cols-3">
            <div><dt className="eyebrow mb-1">Email</dt><dd><a href={`mailto:${m.email}`} className="break-all font-medium text-accent hover:underline">{m.email}</a></dd></div>
            <div><dt className="eyebrow mb-1">Project type</dt><dd className="font-medium">{m.projectType || "—"}</dd></div>
            <div><dt className="eyebrow mb-1">Budget</dt><dd className="font-medium">{m.budget || "Not provided"}</dd></div>
          </dl>
          <h2 className="eyebrow mb-2">Message</h2>
          <p className="whitespace-pre-wrap break-words leading-relaxed">{m.message}</p>
          <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your project inquiry")}`} className="btn btn-accent mt-8 !min-h-10">Reply by email</a>
        </Card>

        <div className="space-y-4">
          <Card title="Status">
            <div className="mb-3"><Badge tone={STATUS_TONE[m.status] ?? "neutral"}>{STATUS_LABEL[m.status] ?? m.status}</Badge></div>
            <form action={setMessageStatus} className="grid gap-2">
              <input type="hidden" name="id" value={m.id} />
              {Object.entries(STATUS_LABEL).map(([k, label]) => (
                <button key={k} name="status" value={k} disabled={m.status === k} className="btn btn-ghost !min-h-9 !justify-start !text-sm disabled:!opacity-40">{label}</button>
              ))}
            </form>
          </Card>
          <Card title="Actions">
            <div className="grid gap-2">
              <form action={setMessageRead}>
                <input type="hidden" name="id" value={m.id} />
                <button name="read" value="false" className="btn btn-ghost w-full !min-h-9 !text-sm">Mark as unread</button>
              </form>
              <form action={deleteMessage}>
                <input type="hidden" name="id" value={m.id} />
                <ConfirmSubmit message="Delete this message permanently?" className="btn btn-ghost w-full !min-h-9 !text-sm !text-red-600">Delete message</ConfirmSubmit>
              </form>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
