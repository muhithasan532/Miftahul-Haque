import { asc } from "drizzle-orm";
import { db } from "@/db";
import { media } from "@/db/schema";
import { ProjectEditor, type ProjectDraft } from "@/components/admin/ProjectEditor";
import { PageHeader } from "@/components/admin/ui";

export default async function NewProjectPage() {
  const images = await db.select().from(media).orderBy(asc(media.id));
  const initial: ProjectDraft = {
    slug: "", title: "", shortName: "", category: "", status: "Concept Project", summary: "", intro: "", role: "", overview: "", tags: "",
    coverUrl: "", coverAlt: "", liveUrl: "", repoUrl: "", featured: false, published: false,
    features: [], sections: [], gallery: [],
  };
  return (
    <>
      <PageHeader title="New project" description="New projects start as drafts. Tick “Published” when you are ready for them to appear on the website." />
      <ProjectEditor initial={initial} images={images.map((m) => ({ id: m.id, url: m.url, alt: m.alt, kind: m.kind })).reverse()} />
    </>
  );
}
