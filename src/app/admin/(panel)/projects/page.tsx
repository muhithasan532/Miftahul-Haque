import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { moveProject, setProjectFlag } from "../../actions";
import { Badge, Empty, PageHeader } from "@/components/admin/ui";

export default async function ProjectsAdminPage() {
  await ensureSeeded();
  const rows = await db.select().from(projects).orderBy(asc(projects.position), asc(projects.id));
  return (
    <>
      <PageHeader
        title="Projects"
        description="Create, edit, reorder, publish and feature projects. The order below is the order used on the website."
        actions={<Link href="/admin/projects/new" className="btn btn-accent !min-h-10">+ New project</Link>}
      />
      {rows.length === 0 ? (
        <Empty title="No projects yet">Create your first project to show it on the website.</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map((p, i) => (
            <li key={p.id} className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center">
              {p.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.coverUrl} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-md border border-line object-cover object-top sm:w-36" />
              ) : (
                <div className="aspect-[16/10] w-full rounded-md bg-line sm:w-36" />
              )}
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <Badge tone={p.published ? "green" : "amber"}>{p.published ? "Published" : "Draft"}</Badge>
                  {p.featured && <Badge tone="blue">Featured</Badge>}
                  <Badge>{p.status}</Badge>
                </div>
                <Link href={`/admin/projects/${p.id}`} className="block truncate font-semibold hover:text-accent">{p.title}</Link>
                <p className="truncate text-sm text-muted">{p.category} · /work/{p.slug}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <form action={moveProject} className="flex gap-1">
                  <input type="hidden" name="id" value={p.id} />
                  <button name="dir" value="up" disabled={i === 0} aria-label="Move up" className="h-9 w-9 rounded-md border border-line bg-white disabled:opacity-30">↑</button>
                  <button name="dir" value="down" disabled={i === rows.length - 1} aria-label="Move down" className="h-9 w-9 rounded-md border border-line bg-white disabled:opacity-30">↓</button>
                </form>
                <form action={setProjectFlag}>
                  <input type="hidden" name="id" value={p.id} />
                  <button name="flag" value="featured" className="btn btn-ghost !min-h-9 !px-3 !text-sm">{p.featured ? "Unfeature" : "Feature"}</button>
                </form>
                <form action={setProjectFlag}>
                  <input type="hidden" name="id" value={p.id} />
                  <button name="flag" value="published" className="btn btn-ghost !min-h-9 !px-3 !text-sm">{p.published ? "Unpublish" : "Publish"}</button>
                </form>
                <Link href={`/admin/projects/${p.id}`} className="btn btn-primary !min-h-9 !px-4 !text-sm">Edit</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
