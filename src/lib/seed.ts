import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  homeSections,
  media,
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
import {
  SEED_NAV,
  SEED_PROCESS,
  SEED_PROJECTS,
  SEED_SECTIONS,
  SEED_SEO,
  SEED_SERVICES,
  SEED_SKILLS,
} from "@/db/seed-data";

const IMAGE_PREFIX: Record<string, string> = {
  "jusfb-institutional-website": "jusfb",
  "vestra-fashion-ecommerce": "vestra",
  "solvion-agency-website": "solvion",
  "rgh-school-website": "rgh",
  "dilraaj-gym-website": "dilraaj",
  "forma-gym-website": "mygymss",
};

let seeded = false;
let seeding: Promise<void> | null = null;

/** Idempotent first-run seeding. Never overwrites existing content. */
export function ensureSeeded(): Promise<void> {
  if (seeded) return Promise.resolve();
  if (!seeding) {
    seeding = run()
      .then(() => {
        seeded = true;
      })
      .catch((err) => {
        seeding = null;
        throw err;
      });
  }
  return seeding;
}

async function run() {
  // Cheap marker check first: after the first run we never open a transaction,
  // so ordinary requests don't hold a pooled connection while rendering.
  const marker = await db.select({ key: siteContent.key }).from(siteContent).where(eq(siteContent.key, "_seeded")).limit(1);
  if (marker.length) return;

  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(884412)`);

    // Content keys: add any that are missing, keep edited values.
    const defaults = { ...CONTENT_DEFAULTS, [CV_URL_KEY]: "", [CV_VISIBLE_KEY]: "false", [CV_LABEL_KEY]: "Resume / CV" };
    await tx
      .insert(siteContent)
      .values(Object.entries(defaults).map(([key, value]) => ({ key, value })))
      .onConflictDoNothing();

    const done = await tx.select().from(siteContent).where(sql`${siteContent.key} = '_seeded'`);
    if (done.length) return;

    await tx.insert(navigationItems).values(SEED_NAV.map((n, i) => ({ ...n, position: i })));
    await tx.insert(homeSections).values(SEED_SECTIONS.map((s, i) => ({ ...s, position: i })));
    await tx.insert(services).values(SEED_SERVICES.map((s, i) => ({ ...s, position: i })));
    await tx.insert(processSteps).values(SEED_PROCESS.map((s, i) => ({ ...s, position: i })));
    await tx.insert(seoMetadata).values(SEED_SEO).onConflictDoNothing();

    for (const [gi, g] of SEED_SKILLS.entries()) {
      const [row] = await tx.insert(skillGroups).values({ name: g.name, position: gi }).returning();
      await tx.insert(skills).values(g.skills.map((name, i) => ({ groupId: row.id, name, position: i })));
    }

    for (const [pi, p] of SEED_PROJECTS.entries()) {
      const prefix = IMAGE_PREFIX[p.slug];
      const img = (n: number) => `/projects/${prefix}-${n}.webp`;
      const [row] = await tx
        .insert(projects)
        .values({
          slug: p.slug, title: p.title, shortName: p.shortName, category: p.category, status: p.status,
          summary: p.summary, intro: p.intro, role: p.role, overview: p.overview, tags: p.tags,
          coverUrl: img(1), coverAlt: `${p.imageAltBase} — home page`, liveUrl: p.liveUrl,
          featured: p.featured, published: true, position: pi,
        })
        .returning();
      await tx.insert(projectFeatures).values(p.features.map((f, i) => ({ ...f, projectId: row.id, position: i })));
      await tx.insert(projectSections).values(
        p.sections.map((s, i) => ({
          projectId: row.id, kind: s.kind, heading: s.heading, body: s.body ?? "", items: s.items ?? [],
          imageUrl: s.imageUrl ?? "", imageAlt: s.imageAlt ?? "", position: i,
        })),
      );
      const gallery = Array.from({ length: p.images - 1 }, (_, i) => i + 2);
      if (gallery.length) {
        await tx.insert(projectMedia).values(
          gallery.map((n, i) => ({
            projectId: row.id, url: img(n), alt: `${p.imageAltBase} — screenshot ${i + 2}`, caption: "", position: i,
          })),
        );
      }
      await tx
        .insert(media)
        .values(
          Array.from({ length: p.images }, (_, i) => ({
            kind: "image", url: img(i + 1), originalName: `${prefix}-${i + 1}.webp`, mime: "image/webp",
            alt: `${p.imageAltBase} — screenshot ${i + 1}`,
          })),
        )
        .onConflictDoNothing();
    }

    await tx.insert(siteContent).values({ key: "_seeded", value: "1" });
  });
}
