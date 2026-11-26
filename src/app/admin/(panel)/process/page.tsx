import { asc } from "drizzle-orm";
import { db } from "@/db";
import { processSteps } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { saveProcess } from "../../actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { RepeaterEditor } from "@/components/admin/RepeaterEditor";
import { PageHeader } from "@/components/admin/ui";

export default async function ProcessAdminPage() {
  await ensureSeeded();
  const rows = await db.select().from(processSteps).orderBy(asc(processSteps.position));
  return (
    <>
      <PageHeader title="Working Process" description="The numbered steps shown on the homepage and About page. Numbers are generated from the order." />
      <AdminForm action={saveProcess}>
        <RepeaterEditor
          name="payload"
          titleField="title"
          addLabel="Add step"
          blank={{ title: "", description: "", visible: true }}
          initial={rows.map((r) => ({ title: r.title, description: r.description, visible: r.visible }))}
          fields={[
            { name: "title", label: "Step title", type: "text" },
            { name: "visible", label: "Visible", type: "bool" },
            { name: "description", label: "Description", type: "textarea" },
          ]}
        />
      </AdminForm>
    </>
  );
}
