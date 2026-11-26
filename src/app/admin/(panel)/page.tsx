import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { contactMessages, media, projects } from "@/db/schema";
import { getContent } from "@/lib/data";
import { CV_URL_KEY } from "@/lib/content-registry";
import { ensureSeeded } from "@/lib/seed";
import { STATUS_LABEL, STATUS_TONE } from "@/lib/message-status";
import { Badge, Card, Empty, PageHeader } from "@/components/admin/ui";

export default async function DashboardPage() {
  await ensureSeeded();
  const [published, drafts, featured, unread, total, mediaCount, recent, c] = await Promise.all([
    db.$count(projects, eq(projects.published, true)),
    db.$count(projects, eq(projects.published, false)),
    db.$count(projects, eq(projects.featured, true)),
    db.$count(contactMessages, eq(contactMessages.isRead, false)),
    db.$count(contactMessages),
    db.$count(media),
    db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(5),
    getContent(),
  ]);

  const stats = [
    { label: "Published projects", value: published, href: "/admin/projects" },
    { label: "Drafts", value: drafts, href: "/admin/projects" },
    { label: "Featured on homepage", value: featured, href: "/admin/projects" },
    { label: "Unread messages", value: unread, href: "/admin/messages" },
  ];
  const checklist = [
    { done: Boolean(c[CV_URL_KEY]), text: "Upload a CV PDF (optional)", href: "/admin/media" },
    { done: Boolean(c["contact.linkedin"]), text: "Add a LinkedIn URL when you have a real profile", href: "/admin/content" },
    { done: featured >= 3, text: "Feature at least three projects", href: "/admin/projects" },
    { done: c["site.url"] !== "https://miftah-three.vercel.app", text: "Set the public website URL to your final domain", href: "/admin/content" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="An overview of your portfolio. Everything on the public website can be edited from the sections on the left." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-xl border border-line bg-surface p-5 transition-colors hover:border-accent">
            <p className="text-3xl font-semibold tracking-tight">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card title="Recent messages" description={`${total} total · ${mediaCount} files in the media library`}>
          {recent.length === 0 ? (
            <Empty title="No messages yet">Inquiries from the contact form will show up here.</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/messages/${m.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-accent">
                    <span className="min-w-0">
                      <span className={`block truncate ${m.isRead ? "" : "font-semibold"}`}>{m.name} <span className="font-normal text-muted">· {m.projectType}</span></span>
                      <span className="block truncate text-sm text-muted">{m.message}</span>
                    </span>
                    <Badge tone={STATUS_TONE[m.status] ?? "neutral"}>{STATUS_LABEL[m.status] ?? m.status}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Quick actions">
            <div className="grid gap-2">
              <Link href="/admin/projects/new" className="btn btn-accent !min-h-10">+ New project</Link>
              <Link href="/admin/home" className="btn btn-ghost !min-h-10">Edit homepage</Link>
              <Link href="/admin/media" className="btn btn-ghost !min-h-10">Open media library</Link>
              <Link href="/" target="_blank" className="btn btn-ghost !min-h-10">View website ↗</Link>
            </div>
          </Card>
          <Card title="Suggested next steps">
            <ul className="space-y-3">
              {checklist.map((i) => (
                <li key={i.text} className="flex items-start gap-3 text-sm">
                  <span aria-hidden className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs ${i.done ? "bg-emerald-500 text-white" : "border border-[#cfcec7]"}`}>{i.done ? "✓" : ""}</span>
                  <Link href={i.href} className={i.done ? "text-muted line-through" : "hover:text-accent"}>{i.text}</Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
