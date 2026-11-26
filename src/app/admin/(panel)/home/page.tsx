import { asc } from "drizzle-orm";
import { db } from "@/db";
import { homeSections } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { saveHomeSections } from "../../actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { RepeaterEditor } from "@/components/admin/RepeaterEditor";
import { Card, PageHeader } from "@/components/admin/ui";

const NAMES: Record<string, string> = { work: "Selected Work", services: "What I Build", tech: "Technologies & Tools", process: "Working Approach", about: "About Preview", contact: "Contact CTA" };

export default async function HomeAdminPage() {
  await ensureSeeded();
  const sections = await db.select().from(homeSections).orderBy(asc(homeSections.position));
  return (
    <>
      <PageHeader title="Home Page" description="Edit the hero, section headings and homepage labels. Reorder or hide whole sections below. Individual cards live under Projects, Services, Skills and Working Process." />
      <div className="space-y-6">
        <ContentEditor groups={["hero", "homeExtras", "aboutPreview", "contactCta"]} sticky={false} />
        <Card title="Section order, visibility and headings" description="The hero always comes first. Use the arrows to reorder sections and untick “Visible” to hide one. The contact section's title and text double as its headline.">
          <AdminForm action={saveHomeSections} sticky={false} submitLabel="Save sections">
            <RepeaterEditor
              name="payload"
              titleField="name"
              fixed
              initial={sections.map((s) => ({ key: s.key, name: NAMES[s.key] ?? s.key, eyebrow: s.eyebrow, title: s.title, description: s.description, visible: s.visible }))}
              fields={[
                { name: "eyebrow", label: "Small label above the heading", type: "text" },
                { name: "visible", label: "Visible on homepage", type: "bool" },
                { name: "title", label: "Heading", type: "textarea" },
                { name: "description", label: "Description", type: "textarea" },
              ]}
            />
          </AdminForm>
        </Card>
      </div>
    </>
  );
}
