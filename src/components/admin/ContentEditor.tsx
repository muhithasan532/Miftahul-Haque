import { fieldsByGroup } from "@/lib/content-registry";
import { getContent } from "@/lib/data";
import { saveContent } from "@/app/admin/actions";
import { AdminForm } from "./AdminForm";
import { Card, ContentInput } from "./ui";

/**
 * One form per card, each with its own Save button directly under the fields it
 * saves. A single form for every card put the only Save button far below the
 * fields (next to another form's button), so an edit made at the top of the
 * page looked like it had been ignored.
 */
export async function ContentEditor({ groups }: { groups: string[] }) {
  const c = await getContent();
  return (
    <div className="space-y-6">
      {fieldsByGroup(groups).map((g) => (
        <Card key={g.id} title={g.title} description={g.description}>
          <AdminForm action={saveContent} sticky={false} submitLabel="Save changes">
            <div className="space-y-4">
              {g.fields.map((f) => <ContentInput key={f.key} field={f} value={c[f.key]} />)}
            </div>
          </AdminForm>
        </Card>
      ))}
    </div>
  );
}
