"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, asc, eq, inArray, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  adminSessions, adminUsers, contactMessages, homeSections, media, navigationItems, processSteps, projectFeatures,
  projectMedia, projectSections, projects, seoMetadata, services, siteContent, skillGroups, skills,
} from "@/db/schema";
import { assertAdmin, createSession, hashPassword, verifyPassword } from "@/lib/auth";
import { CONTENT_FIELDS, CV_LABEL_KEY, CV_URL_KEY, CV_VISIBLE_KEY, FAVICON_URL_KEY, LOGO_URL_KEY } from "@/lib/content-registry";
import { removeUpload } from "@/lib/storage";

type Result = { ok: boolean; message: string; id?: number };
const ok = (message: string, id?: number): Result => ({ ok: true, message, id });
const bad = (message: string): Result => ({ ok: false, message });

function refresh() {
  revalidatePath("/", "layout");
}

function json<T>(fd: FormData, name: string, schema: z.ZodType<T>): T | null {
  try {
    const parsed = schema.safeParse(JSON.parse(String(fd.get(name) ?? "null")));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);
const str = (max: number) => z.string().max(max).default("");
const link = z.string().trim().max(500).refine((v) => v === "" || /^(\/|#|https?:\/\/|mailto:|tel:)/.test(v), "Links must start with /, #, http(s)://, mailto: or tel:");
const optUrl = z.string().trim().max(500).refine((v) => v === "" || /^https?:\/\//.test(v), "URLs must start with http:// or https://");
const imgUrl = z.string().trim().max(500).refine((v) => v === "" || /^(\/|https?:\/\/)/.test(v), "Image URL is invalid");

/* ------------------------------------------------------- site content */

export async function saveContent(_prev: Result | null, fd: FormData): Promise<Result> {
  await assertAdmin();
  const rows: { key: string; value: string }[] = [];
  for (const f of CONTENT_FIELDS) {
    if (!fd.has(f.key)) continue;
    let value = String(fd.get(f.key) ?? "").trim();
    if (value.length > 8000) return bad(`“${f.label}” is too long.`);
    if (f.type === "url" && value && !/^(https?:\/\/|\/)/.test(value)) return bad(`“${f.label}” must be a full URL starting with https://`);
    if (f.key === "site.url") value = value.replace(/\/+$/, "");
    rows.push({ key: f.key, value });
  }
  if (!rows.length) return bad("Nothing to save.");
  await db.insert(siteContent).values(rows).onConflictDoUpdate({ target: siteContent.key, set: { value: sql`excluded.value`, updatedAt: new Date() } });
  refresh();
  return ok("Content saved.");
}

export async function saveHomeSections(_p: Result | null, fd: FormData): Promise<Result> {
  await assertAdmin();
  const data = json(fd, "payload", z.array(z.object({ key: z.string(), eyebrow: str(120), title: str(400), description: str(2000), visible: z.boolean() })));
  if (!data) return bad("Could not read the form data.");
  await db.transaction(async (tx) => {
    for (const [i, s] of data.entries()) {
      await tx.update(homeSections).set({ eyebrow: s.eyebrow, title: s.title, description: s.description, visible: s.visible, position: i }).where(eq(homeSections.key, s.key));
    }
  });
  refresh();
  return ok("Homepage sections saved.");
}

export async function saveNavigation(_p: Result | null, fd: FormData): Promise<Result> {
  await assertAdmin();
  const data = json(fd, "payload", z.array(z.object({ label: z.string().trim().max(80), href: link, visible: z.boolean() })));
  if (!data) return bad("Please check that every link starts with /, http(s)://, mailto: or #.");
  const rows = data.filter((r) => r.label && r.href);
  await db.transaction(async (tx) => {
    await tx.delete(navigationItems);
    if (rows.length) await tx.insert(navigationItems).values(rows.map((r, i) => ({ ...r, position: i })));
  });
  refresh();
  return ok("Navigation saved.");
}

export async function saveServices(_p: Result | null, fd: FormData): Promise<Result> {
  await assertAdmin();
  const data = json(fd, "payload", z.array(z.object({ title: z.string().trim().max(160), description: str(1500), items: z.string().max(1500).default(""), visible: z.boolean() })));
  if (!data) return bad("Could not read the form data.");
  const rows = data.filter((r) => r.title);
  await db.transaction(async (tx) => {
    await tx.delete(services);
    if (rows.length) await tx.insert(services).values(rows.map((r, i) => ({ title: r.title, description: r.description, items: lines(r.items), visible: r.visible, position: i })));
  });
  refresh();
  return ok("Services saved.");
}

export async function saveProcess(_p: Result | null, fd: FormData): Promise<Result> {
  await assertAdmin();
  const data = json(fd, "payload", z.array(z.object({ title: z.string().trim().max(120), description: str(1000), visible: z.boolean() })));
  if (!data) return bad("Could not read the form data.");
  const rows = data.filter((r) => r.title);
  await db.transaction(async (tx) => {
    await tx.delete(processSteps);
    if (rows.length) await tx.insert(processSteps).values(rows.map((r, i) => ({ ...r, position: i })));
  });
  refresh();
  return ok("Working process saved.");
}

export async function saveSkills(_p: Result | null, fd: FormData): Promise<Result> {
  await assertAdmin();
  const data = json(fd, "payload", z.array(z.object({ name: z.string().trim().max(120), skills: z.string().max(3000).default(""), visible: z.boolean() })));
  if (!data) return bad("Could not read the form data.");
  const groups = data.filter((g) => g.name);
  await db.transaction(async (tx) => {
    await tx.delete(skillGroups); // cascades to skills
    for (const [gi, g] of groups.entries()) {
      const [row] = await tx.insert(skillGroups).values({ name: g.name, visible: g.visible, position: gi }).returning({ id: skillGroups.id });
      const names = lines(g.skills);
      if (names.length) await tx.insert(skills).values(names.map((name, i) => ({ groupId: row.id, name: name.slice(0, 120), position: i })));
    }
  });
  refresh();
  return ok("Skills & technologies saved.");
}

export async function saveSeo(_p: Result | null, fd: FormData): Promise<Result> {
  await assertAdmin();
  const data = json(fd, "payload", z.array(z.object({ page: z.enum(["home", "work", "about", "contact"]), title: str(200), description: str(500), ogTitle: str(200), ogDescription: str(500), ogImage: imgUrl })));
  if (!data) return bad("Please check the social image URLs.");
  await db.transaction(async (tx) => {
    for (const r of data) {
      await tx.insert(seoMetadata).values(r).onConflictDoUpdate({ target: seoMetadata.page, set: { ...r, updatedAt: new Date() } });
    }
  });
  refresh();
  return ok("SEO settings saved.");
}

/* ------------------------------------------------------------ branding */

export async function saveBranding(_p: Result | null, fd: FormData): Promise<Result> {
  await assertAdmin();
  const rows = [LOGO_URL_KEY, FAVICON_URL_KEY].map((key) => {
    const parsed = imgUrl.safeParse(String(fd.get(key) ?? ""));
    return { key, value: parsed.success ? parsed.data : null };
  });
  if (rows.some((r) => r.value === null)) return bad("Branding images must use a media library URL.");

  const urls = [...new Set(rows.map((r) => r.value!).filter(Boolean))];
  if (urls.length) {
    const found = await db.select({ url: media.url }).from(media).where(inArray(media.url, urls));
    if (found.length !== urls.length) return bad("Please choose the logo and favicon from the Media Library.");
  }

  await db.insert(siteContent).values(rows.map((r) => ({ key: r.key, value: r.value! })))
    .onConflictDoUpdate({ target: siteContent.key, set: { value: sql`excluded.value`, updatedAt: new Date() } });
  refresh();
  revalidatePath("/admin/settings");
  return ok("Branding saved.");
}

/* ------------------------------------------------------------ projects */

const slugify = (v: string) => v.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100);

const projectSchema = z.object({
  id: z.number().int().optional(),
  slug: z.string().max(120).default(""),
  title: z.string().trim().min(1, "Project title is required.").max(200),
  shortName: str(80), category: str(120), status: z.string().trim().min(1).max(60),
  summary: str(1000), intro: str(1500), role: str(1000), overview: str(6000),
  tags: z.string().max(500).default(""),
  coverUrl: imgUrl, coverAlt: str(300), liveUrl: optUrl, repoUrl: optUrl,
  featured: z.boolean(), published: z.boolean(),
  features: z.array(z.object({ title: z.string().trim().max(200), description: str(1000) })),
  sections: z.array(z.object({ kind: z.enum(["text", "list", "image"]), heading: str(200), body: str(8000), items: z.string().max(5000).default(""), imageUrl: imgUrl, imageAlt: str(300) })),
  gallery: z.array(z.object({ url: imgUrl, alt: str(300), caption: str(300) })),
});

export async function saveProject(_p: Result | null, fd: FormData): Promise<Result> {
  await assertAdmin();
  let raw: unknown = null;
  try { raw = JSON.parse(String(fd.get("payload") ?? "null")); } catch { /* handled below */ }
  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "Please check the form.");
  const d = parsed.data;
  const slug = slugify(d.slug || d.title);
  if (!slug) return bad("Could not create a URL slug from the title.");

  const clash = await db.select({ id: projects.id }).from(projects).where(d.id ? and(eq(projects.slug, slug), ne(projects.id, d.id)) : eq(projects.slug, slug));
  if (clash.length) return bad(`The URL slug “${slug}” is already used by another project.`);

  const tags = d.tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 12);
  const base = {
    slug, title: d.title, shortName: d.shortName, category: d.category, status: d.status, summary: d.summary, intro: d.intro,
    role: d.role, overview: d.overview, tags, coverUrl: d.coverUrl, coverAlt: d.coverAlt, liveUrl: d.liveUrl, repoUrl: d.repoUrl,
    featured: d.featured, published: d.published,
  };

  const id = await db.transaction(async (tx) => {
    let pid = d.id;
    if (pid) {
      await tx.update(projects).set({ ...base, updatedAt: new Date() }).where(eq(projects.id, pid));
    } else {
      const [{ max }] = await tx.select({ max: sql<number>`coalesce(max(${projects.position}), -1)::int` }).from(projects);
      const [row] = await tx.insert(projects).values({ ...base, position: max + 1 }).returning({ id: projects.id });
      pid = row.id;
    }
    await tx.delete(projectFeatures).where(eq(projectFeatures.projectId, pid));
    await tx.delete(projectSections).where(eq(projectSections.projectId, pid));
    await tx.delete(projectMedia).where(eq(projectMedia.projectId, pid));
    const feats = d.features.filter((f) => f.title);
    if (feats.length) await tx.insert(projectFeatures).values(feats.map((f, i) => ({ ...f, projectId: pid!, position: i })));
    const secs = d.sections.filter((s) => s.heading || s.body || s.items.trim() || s.imageUrl);
    if (secs.length) await tx.insert(projectSections).values(secs.map((s, i) => ({ projectId: pid!, kind: s.kind, heading: s.heading, body: s.body, items: lines(s.items), imageUrl: s.imageUrl, imageAlt: s.imageAlt, position: i })));
    const gal = d.gallery.filter((g) => g.url);
    if (gal.length) await tx.insert(projectMedia).values(gal.map((g, i) => ({ ...g, projectId: pid!, position: i })));
    return pid;
  });
  refresh();
  return ok(d.published ? "Project saved and published." : "Project saved as draft.", id);
}

export async function setProjectFlag(fd: FormData) {
  await assertAdmin();
  const id = Number(fd.get("id"));
  const flag = String(fd.get("flag"));
  if (!id || (flag !== "published" && flag !== "featured")) return;
  const [p] = await db.select().from(projects).where(eq(projects.id, id));
  if (!p) return;
  await db.update(projects).set({ [flag]: !p[flag], updatedAt: new Date() }).where(eq(projects.id, id));
  refresh();
  revalidatePath("/admin/projects");
}

export async function moveProject(fd: FormData) {
  await assertAdmin();
  const id = Number(fd.get("id"));
  const dir = fd.get("dir") === "up" ? -1 : 1;
  const all = await db.select({ id: projects.id }).from(projects).orderBy(asc(projects.position), asc(projects.id));
  const i = all.findIndex((p) => p.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= all.length) return;
  [all[i], all[j]] = [all[j], all[i]];
  await db.transaction(async (tx) => {
    for (const [pos, p] of all.entries()) await tx.update(projects).set({ position: pos }).where(eq(projects.id, p.id));
  });
  refresh();
  revalidatePath("/admin/projects");
}

export async function deleteProject(fd: FormData) {
  await assertAdmin();
  const id = Number(fd.get("id"));
  if (id) await db.delete(projects).where(eq(projects.id, id));
  refresh();
  redirect("/admin/projects");
}

/* --------------------------------------------------------------- media */

export async function updateMediaAlt(id: number, alt: string): Promise<Result> {
  await assertAdmin();
  await db.update(media).set({ alt: alt.slice(0, 300) }).where(eq(media.id, id));
  revalidatePath("/admin/media");
  return ok("Alt text saved.");
}

export async function deleteMedia(id: number): Promise<Result> {
  await assertAdmin();
  const [m] = await db.select().from(media).where(eq(media.id, id));
  if (!m) return bad("File not found.");
  const [uses] = await Promise.all([
    Promise.all([
      db.select({ id: projects.id }).from(projects).where(eq(projects.coverUrl, m.url)),
      db.select({ id: projectMedia.id }).from(projectMedia).where(eq(projectMedia.url, m.url)),
      db.select({ id: projectSections.id }).from(projectSections).where(eq(projectSections.imageUrl, m.url)),
      db.select({ page: seoMetadata.page }).from(seoMetadata).where(eq(seoMetadata.ogImage, m.url)),
      db.select({ key: siteContent.key }).from(siteContent).where(eq(siteContent.value, m.url)),
    ]),
  ]);
  const count = uses.reduce((n, r) => n + r.length, 0);
  if (count > 0) return bad(`This file is still used in ${count} place${count > 1 ? "s" : ""} (project covers, galleries, social images, branding or the CV). Replace it there first.`);
  if (m.storedName) await removeUpload(m.storedName);
  await db.delete(media).where(eq(media.id, id));
  revalidatePath("/admin/media");
  return ok("File deleted.");
}

export async function saveCv(_p: Result | null, fd: FormData): Promise<Result> {
  await assertAdmin();
  const url = String(fd.get("url") ?? "");
  const visible = fd.get("visible") === "on";
  const label = String(fd.get("label") ?? "").trim().slice(0, 60) || "Resume / CV";
  if (url) {
    const [m] = await db.select().from(media).where(and(eq(media.url, url), eq(media.kind, "cv")));
    if (!m) return bad("That CV file is not in the media library.");
  }
  if (visible && !url) return bad("Upload a CV PDF before making it visible.");
  await db.insert(siteContent).values([
    { key: CV_URL_KEY, value: url }, { key: CV_VISIBLE_KEY, value: visible ? "true" : "false" }, { key: CV_LABEL_KEY, value: label },
  ]).onConflictDoUpdate({ target: siteContent.key, set: { value: sql`excluded.value`, updatedAt: new Date() } });
  refresh();
  revalidatePath("/admin/media");
  return ok(visible ? "CV saved and visible on the website." : "CV saved and hidden.");
}

/* ------------------------------------------------------------ messages */

const STATUSES = ["new", "in_progress", "replied", "archived"];

export async function setMessageStatus(fd: FormData) {
  await assertAdmin();
  const id = Number(fd.get("id"));
  const status = String(fd.get("status"));
  if (!id || !STATUSES.includes(status)) return;
  await db.update(contactMessages).set({ status }).where(eq(contactMessages.id, id));
  revalidatePath("/admin/messages");
  revalidatePath(`/admin/messages/${id}`);
}

export async function setMessageRead(fd: FormData) {
  await assertAdmin();
  const id = Number(fd.get("id"));
  const isRead = fd.get("read") === "true";
  if (!id) return;
  await db.update(contactMessages).set({ isRead }).where(eq(contactMessages.id, id));
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(fd: FormData) {
  await assertAdmin();
  const id = Number(fd.get("id"));
  if (id) await db.delete(contactMessages).where(eq(contactMessages.id, id));
  revalidatePath("/admin", "layout");
  redirect("/admin/messages");
}

export async function markMessagesRead(ids: number[]) {
  await assertAdmin();
  if (ids.length) await db.update(contactMessages).set({ isRead: true }).where(inArray(contactMessages.id, ids));
}

/* ------------------------------------------------------------- account */

export async function changePassword(_p: Result | null, fd: FormData): Promise<Result> {
  const admin = await assertAdmin();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (next.length < 10) return bad("Use at least 10 characters for the new password.");
  if (next !== String(fd.get("confirm") ?? "")) return bad("The new passwords do not match.");
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.id, admin.id));
  if (!user || !(await verifyPassword(current, user.passwordHash))) return bad("Your current password is incorrect.");
  await db.update(adminUsers).set({ passwordHash: await hashPassword(next), updatedAt: new Date() }).where(eq(adminUsers.id, admin.id));
  await db.delete(adminSessions).where(eq(adminSessions.userId, admin.id)); // sign out everywhere
  await createSession(admin.id);
  return ok("Password updated. Other sessions were signed out.");
}
