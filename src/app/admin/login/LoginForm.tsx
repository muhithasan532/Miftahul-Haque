"use client";

import { useActionState, useState } from "react";
import { login, setupAdmin, type AuthState } from "./actions";
import { Spinner } from "@/components/admin/AdminForm";

export function LoginForm({ setup, needsToken }: { setup: boolean; needsToken: boolean }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(setup ? setupAdmin : login, null);
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="space-y-5">
      {state?.error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      {setup && (
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium">Your name</label>
          <input id="name" name="name" required autoComplete="name" className="field" defaultValue="Miftahul Haque" />
        </div>
      )}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" required minLength={setup ? 10 : undefined} autoComplete={setup ? "new-password" : "current-password"} className="field" />
        {setup && <p className="mt-1 text-xs text-muted">At least 10 characters.</p>}
      </div>
      {setup && (
        <div>
          <label htmlFor="confirm" className="mb-1.5 block text-sm font-medium">Confirm password</label>
          <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className="field" />
        </div>
      )}
      {setup && needsToken && (
        <div>
          <label htmlFor="token" className="mb-1.5 block text-sm font-medium">Setup token</label>
          <input id="token" name="token" type="password" required className="field" />
          <p className="mt-1 text-xs text-muted">The value of ADMIN_SETUP_TOKEN on the server.</p>
        </div>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending && <Spinner />} {setup ? "Create administrator" : "Sign in"}
      </button>
    </form>
  );
}
