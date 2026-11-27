import { cache } from "react";
import { and, asc, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  homeSections,
  navigationItems,
  processSteps,
  projectFeatures,
  projectMedia,
  projectSections,
  projects,
  seoMetadata,
  services,
  siteContent,
  skillGroups,
  skills,
} from "@/db/schema";
import { CONTENT_DEFAULTS, CV_LABEL_KEY, CV_URL_KEY, CV_VISIBLE_KEY } from "@/lib/content-registry";
import { ensureSeeded } from "@/lib/seed";

export type Content = Record<string, string>;

export const getContent = cache(async (): Promise<Content> => {
  await ensureSeeded();
  const rows = await db.select().from(siteContent);
  const map: Content = { ...CONTENT_DEFAULTS };
  for (const r of rows) map[r.key] = r.value;
  return map;
});

export const getNav = cache(async () => {
  await ensureSeeded();
  return db.select().from(navigationItems).where(eq(navigationItems.visible, true)).orderBy(asc(navigationItems.position));
});

export const getSections = cache(async () => {
  await ensureSeeded();
  return db.select().from(homeSections).orderBy(asc(homeSections.position));
});

export const getServices = cache(async () => {
  await ensureSeeded();
  return db.select().from(services).where(eq(services.visible, true)).orderBy(asc(services.position));
});

export const getProcess = cache(async () => {
  await ensureSeeded();
  return db.select().from(processSteps).where(eq(processSteps.visible, true)).orderBy(asc(processSteps.position));
});

export const getSkillGroups = cache(async () => {
  await ensureSeeded();
  const groups = await db.select().from(skillGroups).where(eq(skillGroups.visible, true)).orderBy(asc(skillGroups.position));
  const all = await db.select().from(skills).orderBy(asc(skills.position));
  return groups.map((g) => ({ ...g, skills: all.filter((s) => s.groupId === g.id) }));
});

export const getSeo = cache(async (page: string) => {
  await ensureSeeded();
  const [row] = await db.select().from(seoMetadata).where(eq(seoMetadata.page, page));
  return row ?? null;
});

export const getPublishedProjects = cache(async (opts?: { featured?: boolean }) => {
  await ensureSeeded();
  const where = opts?.featured ? and(eq(projects.published, true), eq(projects.featured, true)) : eq(projects.published, true);
  return db.select().from(projects).where(where).orderBy(asc(projects.position), desc(projects.id));
});

export const getProjectBySlug = cache(async (slug: string, includeDraft = false) => {
  await ensureSeeded();
  const [project] = await db.select().from(projects).where(eq(projects.slug, slug));
  if (!project || (!project.published && !includeDraft)) return null;
  return loadProjectParts(project);
});

export async function loadProjectParts(project: typeof projects.$inferSelect) {
  const [features, sections, gallery] = await Promise.all([
    db.select().from(projectFeatures).where(eq(projectFeatures.projectId, project.id)).orderBy(asc(projectFeatures.position)),
    db.select().from(projectSections).where(eq(projectSections.projectId, project.id)).orderBy(asc(projectSections.position)),
    db.select().from(projectMedia).where(eq(projectMedia.projectId, project.id)).orderBy(asc(projectMedia.position)),
  ]);
  return { project, features, sections, gallery };
}

export const getRelatedProjects = cache(async (id: number, limit = 2) => {
  const rows = await db
    .select()
    .from(projects)
    .where(and(eq(projects.published, true), ne(projects.id, id)))
    .orderBy(desc(projects.featured), asc(projects.position))
    .limit(limit);
  return rows;
});

/* ------------------------------------------------------------ helpers */

export function contactLinks(c: Content) {
  const email = c["contact.email"].trim();
  const wa = c["contact.whatsapp"].replace(/[^\d]/g, "");
  const msg = encodeURIComponent(c["contact.whatsapp_message"] || "");
  return {
    email: email ? { label: email, href: `mailto:${email}` } : null,
    whatsapp: wa ? { label: c["contact.whatsapp"], href: `https://wa.me/${wa}${msg ? `?text=${msg}` : ""}` } : null,
    github: c["contact.github"].trim() ? { label: c["contact.github"].replace(/^https?:\/\/(www\.)?/, ""), href: c["contact.github"].trim() } : null,
    linkedin: c["contact.linkedin"].trim() ? { label: c["contact.linkedin"].replace(/^https?:\/\/(www\.)?/, ""), href: c["contact.linkedin"].trim() } : null,
    location: c["contact.location"].trim(),
  };
}

export function cvInfo(c: Content) {
  const url = c[CV_URL_KEY];
  return url && c[CV_VISIBLE_KEY] === "true" ? { url, label: c[CV_LABEL_KEY] || "Resume / CV" } : null;
}

export const paragraphs = (text: string) => text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
export const lines = (text: string) => text.split(/\r?\n/).map((p) => p.trim()).filter(Boolean);

export function siteUrl(c: Content) {
  return (c["site.url"] || "http://localhost:3000").replace(/\/$/, "");
}
