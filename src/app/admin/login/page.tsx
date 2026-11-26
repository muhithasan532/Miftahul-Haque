import { redirect } from "next/navigation";
import { adminExists, getAdmin } from "@/lib/auth";
import { LogoMark } from "@/components/site/Logo";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  const exists = await adminExists();
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center gap-3">
          <LogoMark size={40} />
          <div>
            <p className="font-semibold leading-tight">Portfolio CMS</p>
            <p className="text-sm text-muted">{exists ? "Administrator sign in" : "First-time setup"}</p>
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-6 md:p-8">
          <LoginForm setup={!exists} needsToken={Boolean(process.env.ADMIN_SETUP_TOKEN)} />
        </div>
        <p className="mt-6 text-center text-xs text-muted">
          {exists ? "Access is limited to authorised administrators. There is no public registration." : "Create the one administrator account now. This form disappears as soon as the account exists."}
        </p>
      </div>
    </main>
  );
}
