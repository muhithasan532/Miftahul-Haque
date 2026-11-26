import type { Metadata } from "next";
import { getContent, getSeo, siteUrl } from "@/lib/data";

export async function pageMetadata(page: string, path: string): Promise<Metadata> {
  const [c, seo] = await Promise.all([getContent(), getSeo(page)]);
  const title = seo?.title || `${c["site.name"]} — ${c["site.role"]}`;
  const description = seo?.description || "";
  const image = seo?.ogImage;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `${siteUrl(c)}${path}` },
    openGraph: {
      type: "website",
      url: `${siteUrl(c)}${path}`,
      siteName: c["site.name"],
      title: seo?.ogTitle || title,
      description: seo?.ogDescription || description,
      ...(image ? { images: [{ url: image, width: 1440, height: 900 }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: seo?.ogTitle || title,
      description: seo?.ogDescription || description,
      ...(image ? { images: [image] } : {}),
    },
  };
}
