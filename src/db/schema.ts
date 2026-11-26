import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

/* ---------------------------------------------------------------- auth */

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull().default("Admin"),
  passwordHash: text("password_hash").notNull(),
  ...timestamps,
});

export const adminSessions = pgTable(
  "admin_sessions",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("admin_sessions_user_idx").on(t.userId)],
);

/* ------------------------------------------------------------- content */

/** Every independently editable piece of public text (key -> value). */
export const siteContent = pgTable("site_content", {
  key: varchar("key", { length: 120 }).primaryKey(),
  value: text("value").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const navigationItems = pgTable("navigation_items", {
  id: serial("id").primaryKey(),
  label: varchar("label", { length: 80 }).notNull(),
  href: varchar("href", { length: 300 }).notNull(),
  visible: boolean("visible").notNull().default(true),
  position: integer("position").notNull().default(0),
});

export const homeSections = pgTable("home_sections", {
  key: varchar("key", { length: 40 }).primaryKey(),
  eyebrow: varchar("eyebrow", { length: 120 }).notNull().default(""),
  title: text("title").notNull().default(""),
  description: text("description").notNull().default(""),
  visible: boolean("visible").notNull().default(true),
  position: integer("position").notNull().default(0),
});

export const seoMetadata = pgTable("seo_metadata", {
  page: varchar("page", { length: 40 }).primaryKey(),
  title: varchar("title", { length: 200 }).notNull().default(""),
  description: text("description").notNull().default(""),
  ogTitle: varchar("og_title", { length: 200 }).notNull().default(""),
  ogDescription: text("og_description").notNull().default(""),
  ogImage: text("og_image").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 160 }).notNull(),
  description: text("description").notNull().default(""),
  items: text("items").array().notNull().default([]),
  visible: boolean("visible").notNull().default(true),
  position: integer("position").notNull().default(0),
});

export const skillGroups = pgTable("skill_groups", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  visible: boolean("visible").notNull().default(true),
  position: integer("position").notNull().default(0),
});

export const skills = pgTable(
  "skills",
  {
    id: serial("id").primaryKey(),
    groupId: integer("group_id")
      .notNull()
      .references(() => skillGroups.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 120 }).notNull(),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("skills_group_idx").on(t.groupId)],
);

export const processSteps = pgTable("process_steps", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 120 }).notNull(),
  description: text("description").notNull().default(""),
  visible: boolean("visible").notNull().default(true),
  position: integer("position").notNull().default(0),
});

/* ------------------------------------------------------------ projects */

export const projects = pgTable(
  "projects",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    shortName: varchar("short_name", { length: 80 }).notNull().default(""),
    category: varchar("category", { length: 120 }).notNull().default(""),
    status: varchar("status", { length: 60 }).notNull().default("Concept Project"),
    summary: text("summary").notNull().default(""),
    intro: text("intro").notNull().default(""),
    role: text("role").notNull().default(""),
    overview: text("overview").notNull().default(""),
    tags: text("tags").array().notNull().default([]),
    coverUrl: text("cover_url").notNull().default(""),
    coverAlt: text("cover_alt").notNull().default(""),
    liveUrl: text("live_url").notNull().default(""),
    repoUrl: text("repo_url").notNull().default(""),
    featured: boolean("featured").notNull().default(false),
    published: boolean("published").notNull().default(false),
    position: integer("position").notNull().default(0),
    ...timestamps,
  },
  (t) => [uniqueIndex("projects_slug_idx").on(t.slug)],
);

export const projectFeatures = pgTable(
  "project_features",
  {
    id: serial("id").primaryKey(),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description").notNull().default(""),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("project_features_project_idx").on(t.projectId)],
);

/** Flexible case-study blocks: text, list (bullets), or image. */
export const projectSections = pgTable(
  "project_sections",
  {
    id: serial("id").primaryKey(),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 16 }).notNull().default("text"),
    heading: varchar("heading", { length: 200 }).notNull().default(""),
    body: text("body").notNull().default(""),
    items: text("items").array().notNull().default([]),
    imageUrl: text("image_url").notNull().default(""),
    imageAlt: text("image_alt").notNull().default(""),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("project_sections_project_idx").on(t.projectId)],
);

export const projectMedia = pgTable(
  "project_media",
  {
    id: serial("id").primaryKey(),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: text("alt").notNull().default(""),
    caption: text("caption").notNull().default(""),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("project_media_project_idx").on(t.projectId)],
);

/* --------------------------------------------------------------- media */

export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  kind: varchar("kind", { length: 16 }).notNull().default("image"),
  url: text("url").notNull().unique(),
  /** File name inside the upload directory; null for bundled static assets. */
  storedName: varchar("stored_name", { length: 120 }),
  originalName: varchar("original_name", { length: 255 }).notNull().default(""),
  mime: varchar("mime", { length: 80 }).notNull().default(""),
  size: integer("size").notNull().default(0),
  alt: text("alt").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------- inbox */

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    projectType: varchar("project_type", { length: 80 }).notNull().default(""),
    budget: varchar("budget", { length: 80 }).notNull().default(""),
    message: text("message").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("new"),
    isRead: boolean("is_read").notNull().default(false),
    ipHash: varchar("ip_hash", { length: 64 }).notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("contact_messages_ip_idx").on(t.ipHash, t.createdAt)],
);

export type Project = typeof projects.$inferSelect;
export type ProjectFeature = typeof projectFeatures.$inferSelect;
export type ProjectSection = typeof projectSections.$inferSelect;
export type ProjectMedia = typeof projectMedia.$inferSelect;
export type MediaRow = typeof media.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
