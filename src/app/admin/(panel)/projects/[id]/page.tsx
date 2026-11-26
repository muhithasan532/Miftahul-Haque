import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { media, projects } from "@/db/schema";
import { loadProjectParts } from "@/lib/data";
import { deleteProject } from "../../../actions";
import { ProjectEditor, type ProjectDraft } from "@/components/admin/ProjectEditor";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { Card, PageHeader } from "@/components/admin/ui";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pid = Number(id);
  if (!Number.isInteger(pid)) notFound();
  const [project] = await db.select().from(projects).where(eq(projects.id, pid));
  if (!project) notFound();
  const [{ features, sections, gallery }, images] = await Promise.all([loadProjectParts(project), db.select().from(media).orderBy(asc(media.id))]);

  const initial: ProjectDraft = {
    id: project.id, slug: project.slug, title: project.title, shortName: project.shortName, category: project.category, status: project.status,
    summary: project.summary, intro: project.intro, role: project.role, overview: project.overview, tags: project.tags.join(", "),
    coverUrl: project.coverUrl, coverAlt: project.coverAlt, liveUrl: project.liveUrl, repoUrl: project.repoUrl,
    featured: project.featured, published: project.published,
    features: features.map((f) => ({ title: f.title, description: f.description })),
    sections: sections.map((s) => ({ kind: s.kind as "text" | "list" | "image", heading: s.heading, body: s.body, items: s.items.join("\n"), imageUrl: s.imageUrl, imageAlt: s.imageAlt })),
    gallery: gallery.map((g) => ({ url: g.url, alt: g.alt, caption: g.caption })),
  };

  return (
    <>
      <PageHeader
        title={project.shortName || project.title}
        description={project.published ? `Published at /work/${project.slug}` : "Draft — not visible on the website yet."}
        actions={
          <div className="flex gap-2">
            <Link href="/admin/projects" className="btn btn-ghost !min-h-10">← All projects</Link>
            {project.published && <Link href={`/work/${project.slug}`} target="_blank" className="btn btn-ghost !min-h-10">View live ↗</Link>}
          </div>
        }
      />
      <ProjectEditor initial={initial} images={images.map((m) => ({ id: m.id, url: m.url, alt: m.alt, kind: m.kind })).reverse()} />
      <div className="mt-10">
        <Card title="Danger zone" description="Deleting a project removes its features, content blocks and gallery. Uploaded images stay in the media library.">
          <form action={deleteProject}>
            <input type="hidden" name="id" value={project.id} />
            <ConfirmSubmit message={`Delete “${project.title}” permanently? This cannot be undone.`} className="btn !min-h-10 border border-red-300 text-red-600 hover:bg-red-50">Delete project</ConfirmSubmit>
          </form>
        </Card>
      </div>
    </>
  );
}
