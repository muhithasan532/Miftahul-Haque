import { asc } from "drizzle-orm";
import { db } from "@/db";
import { services } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { saveServices } from "../../actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { RepeaterEditor } from "@/components/admin/RepeaterEditor";
import { PageHeader } from "@/components/admin/ui";

export default async function ServicesAdminPage() {
  await ensureSeeded();
  const rows = await db.select().from(services).orderBy(asc(services.position));
  return (
    <>
      <PageHeader title="Services" description="The “What I Build” cards on the homepage." />
      <AdminForm action={saveServices}>
        <RepeaterEditor
          name="payload"
          titleField="title"
          addLabel="Add service"
          blank={{ title: "", description: "", items: "", visible: true }}
          initial={rows.map((r) => ({ title: r.title, description: r.description, items: r.items.join("\n"), visible: r.visible }))}
          fields={[
            { name: "title", label: "Title", type: "text" },
            { name: "visible", label: "Visible", type: "bool" },
            { name: "description", label: "Description", type: "textarea" },
            { name: "items", label: "Small tags", type: "lines", help: "One per line." },
          ]}
        />
      </AdminForm>
    </>
  );
}
