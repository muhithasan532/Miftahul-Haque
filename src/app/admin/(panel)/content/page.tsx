import { asc } from "drizzle-orm";
import { db } from "@/db";
import { navigationItems } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { saveNavigation } from "../../actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { RepeaterEditor } from "@/components/admin/RepeaterEditor";
import { Card, PageHeader } from "@/components/admin/ui";

export default async function SiteContentPage() {
  await ensureSeeded();
  const nav = await db.select().from(navigationItems).orderBy(asc(navigationItems.position));
  return (
    <>
      <PageHeader title="Site Content" description="Brand identity, navigation, contact details, footer and the labels used across the public website." />
      <div className="space-y-6">
        <Card title="Navigation" description="Header and footer links, in display order. Use the arrows to reorder.">
          <AdminForm action={saveNavigation} sticky={false} submitLabel="Save navigation">
            <RepeaterEditor
              name="payload"
              titleField="label"
              addLabel="Add link"
              blank={{ label: "", href: "/", visible: true }}
              initial={nav.map((n) => ({ label: n.label, href: n.href, visible: n.visible }))}
              fields={[
                { name: "label", label: "Label", type: "text" },
                { name: "href", label: "Link", type: "text", placeholder: "/work or https://…" },
                { name: "visible", label: "Visible", type: "bool" },
              ]}
            />
          </AdminForm>
        </Card>
        <ContentEditor groups={["identity", "contactInfo", "contactPage", "workPage", "footer", "uiLabels", "system"]} />
      </div>
    </>
  );
}
