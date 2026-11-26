import { asc } from "drizzle-orm";
import { db } from "@/db";
import { media, seoMetadata } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { getContent } from "@/lib/data";
import { FAVICON_URL_KEY, LOGO_URL_KEY } from "@/lib/content-registry";
import { BrandingEditor } from "@/components/admin/BrandingEditor";
import { SeoEditor } from "@/components/admin/SeoEditor";
import { Card, PageHeader } from "@/components/admin/ui";

const ORDER = ["home", "work", "about", "contact"];

export default async function SettingsPage() {
  await ensureSeeded();
  const [seo, images, c] = await Promise.all([db.select().from(seoMetadata), db.select().from(media).orderBy(asc(media.id)), getContent()]);
  const rows = ORDER.map((page) => {
    const r = seo.find((s) => s.page === page);
    return { page, title: r?.title ?? "", description: r?.description ?? "", ogTitle: r?.ogTitle ?? "", ogDescription: r?.ogDescription ?? "", ogImage: r?.ogImage ?? "" };
  });
  return (
    <>
      <PageHeader title="SEO & Settings" description="Logo, favicon and search and social sharing information. Project case studies use their own title, summary and cover image automatically." />
      <div className="space-y-6">
        <BrandingEditor
          logoUrl={c[LOGO_URL_KEY]}
          faviconUrl={c[FAVICON_URL_KEY]}
          monogram={c["site.logo_text"]}
          images={images.map((m) => ({ id: m.id, url: m.url, alt: m.alt, kind: m.kind })).reverse()}
        />
        <Card title="Site address" description="The public URL of the website is used for canonical links, the sitemap and social previews. Change it in Site Content → Identity & brand.">
          <p className="font-mono text-sm text-muted">Set “Public website URL” under Site Content.</p>
        </Card>
        <SeoEditor initial={rows} images={images.map((m) => ({ id: m.id, url: m.url, alt: m.alt, kind: m.kind })).reverse()} />
      </div>
    </>
  );
}
