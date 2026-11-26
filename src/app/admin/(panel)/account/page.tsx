import { requireAdmin } from "@/lib/auth";
import { changePassword } from "../../actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { Card, FieldRow, PageHeader } from "@/components/admin/ui";

export default async function AccountPage() {
  const admin = await requireAdmin();
  return (
    <>
      <PageHeader title="Admin Account" description="Manage how you sign in to this dashboard." />
      <div className="space-y-6">
        <Card title="Signed in as">
          <p className="font-medium">{admin.name}</p>
          <p className="text-sm text-muted">{admin.email}</p>
        </Card>
        <Card title="Change password" description="Changing your password signs out every other session.">
          <AdminForm action={changePassword} sticky={false} submitLabel="Update password">
            <div className="max-w-md space-y-4">
              <FieldRow label="Current password" htmlFor="cur"><input id="cur" name="current" type="password" required autoComplete="current-password" className="field" /></FieldRow>
              <FieldRow label="New password" htmlFor="new" help="At least 10 characters."><input id="new" name="next" type="password" required minLength={10} autoComplete="new-password" className="field" /></FieldRow>
              <FieldRow label="Confirm new password" htmlFor="conf"><input id="conf" name="confirm" type="password" required autoComplete="new-password" className="field" /></FieldRow>
            </div>
          </AdminForm>
        </Card>
      </div>
    </>
  );
}
