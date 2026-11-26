import { asc } from "drizzle-orm";
import { db } from "@/db";
import { skillGroups, skills } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { saveSkills } from "../../actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { RepeaterEditor } from "@/components/admin/RepeaterEditor";
import { PageHeader } from "@/components/admin/ui";

export default async function SkillsAdminPage() {
  await ensureSeeded();
  const groups = await db.select().from(skillGroups).orderBy(asc(skillGroups.position));
  const all = await db.select().from(skills).orderBy(asc(skills.position));
  return (
    <>
      <PageHeader title="Skills & Technologies" description="Technology groups shown on the homepage and About page. Only list tools you genuinely work with." />
      <AdminForm action={saveSkills}>
        <RepeaterEditor
          name="payload"
          titleField="name"
          addLabel="Add group"
          blank={{ name: "", skills: "", visible: true }}
          initial={groups.map((g) => ({ name: g.name, skills: all.filter((s) => s.groupId === g.id).map((s) => s.name).join("\n"), visible: g.visible }))}
          fields={[
            { name: "name", label: "Group name", type: "text" },
            { name: "visible", label: "Visible", type: "bool" },
            { name: "skills", label: "Skills", type: "lines", help: "One skill per line, in display order." },
          ]}
        />
      </AdminForm>
    </>
  );
}
