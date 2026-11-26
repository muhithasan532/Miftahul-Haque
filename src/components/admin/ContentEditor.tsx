import { fieldsByGroup } from "@/lib/content-registry";
import { getContent } from "@/lib/data";
import { saveContent } from "@/app/admin/actions";
import { AdminForm } from "./AdminForm";
import { Card, ContentInput } from "./ui";

/** One form, one Save button, for any set of registry groups. */
export async function ContentEditor({ groups, sticky = true }: { groups: string[]; sticky?: boolean }) {
  const c = await getContent();
  return (
    <AdminForm action={saveContent} sticky={sticky}>
      <div className="space-y-6">
        {fieldsByGroup(groups).map((g) => (
          <Card key={g.id} title={g.title} description={g.description}>
            <div className="space-y-4">
              {g.fields.map((f) => <ContentInput key={f.key} field={f} value={c[f.key]} />)}
            </div>
          </Card>
        ))}
      </div>
    </AdminForm>
  );
}
