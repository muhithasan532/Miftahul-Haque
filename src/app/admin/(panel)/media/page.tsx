import { desc } from "drizzle-orm";
import { db } from "@/db";
import { media, projectMedia, projectSections, projects, seoMetadata } from "@/db/schema";
import { getContent } from "@/lib/data";
import { CV_LABEL_KEY, CV_URL_KEY, CV_VISIBLE_KEY } from "@/lib/content-registry";
import { ensureSeeded } from "@/lib/seed";
import { CvManager, MediaLibrary } from "@/components/admin/MediaLibrary";
import { Card, PageHeader } from "@/components/admin/ui";

export default async function MediaPage() {
  await ensureSeeded();
  const [rows, c, covers, gallery, secs, seo] = await Promise.all([
    db.select().from(media).orderBy(desc(media.id)),
    getContent(),
    db.select({ u: projects.coverUrl }).from(projects),
    db.select({ u: projectMedia.url }).from(projectMedia),
    db.select({ u: projectSections.imageUrl }).from(projectSections),
    db.select({ u: seoMetadata.ogImage }).from(seoMetadata),
  ]);
  const usage = new Map<string, number>();
  for (const { u } of [...covers, ...gallery, ...secs, ...seo]) if (u) usage.set(u, (usage.get(u) ?? 0) + 1);

  const images = rows.filter((r) => r.kind === "image");
  const cvRow = rows.find((r) => r.url === c[CV_URL_KEY] && r.kind === "cv");

  return (
    <>
      <PageHeader title="Media Library" description="Images are stored as files on the server, never in the database. Add alt text to every image used on the website." />
      <div className="space-y-6">
        <Card title="Resume / CV" description="Upload a PDF and choose whether the link appears on the public website. It stays hidden until you tick the box.">
          <CvManager url={c[CV_URL_KEY]} visible={c[CV_VISIBLE_KEY] === "true"} label={c[CV_LABEL_KEY]} originalName={cvRow?.originalName ?? ""} />
        </Card>
        <Card title={`Images (${images.length})`}>
          <MediaLibrary
            items={images.map((m) => ({ id: m.id, url: m.url, alt: m.alt, originalName: m.originalName, size: m.size, bundled: !m.storedName, usedBy: usage.get(m.url) ?? 0 }))}
          />
        </Card>
      </div>
    </>
  );
}
