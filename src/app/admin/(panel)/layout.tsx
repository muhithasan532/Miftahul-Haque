import type { ReactNode } from "react";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { getContent } from "@/lib/data";
import { LOGO_URL_KEY } from "@/lib/content-registry";
import { ensureSeeded } from "@/lib/seed";
import { AdminShell } from "@/components/admin/AdminShell";
import { VersionGuard } from "@/components/admin/VersionGuard";
import { buildId } from "@/lib/build-id";
import { logout } from "../login/actions";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  await ensureSeeded();
  const [unread, c] = await Promise.all([db.$count(contactMessages, eq(contactMessages.isRead, false)), getContent()]);
  const links = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/content", label: "Site Content" },
    { href: "/admin/home", label: "Home Page" },
    { href: "/admin/projects", label: "Projects" },
    { href: "/admin/services", label: "Services" },
    { href: "/admin/skills", label: "Skills & Technologies" },
    { href: "/admin/about", label: "About Page" },
    { href: "/admin/process", label: "Working Process" },
    { href: "/admin/messages", label: "Contact Messages", badge: unread },
    { href: "/admin/media", label: "Media Library" },
    { href: "/admin/settings", label: "SEO & Settings" },
    { href: "/admin/account", label: "Admin Account" },
  ];
  return (
    <AdminShell links={links} email={admin.email} logout={logout} logoUrl={c[LOGO_URL_KEY]} monogram={c["site.logo_text"]}>
      <VersionGuard build={buildId()} />
      {children}
    </AdminShell>
  );
}
