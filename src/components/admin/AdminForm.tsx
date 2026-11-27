"use client";

import { createContext, useCallback, useContext, useEffect, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";

export type ActionResult = { ok: boolean; message: string; id?: number } | null;

const DirtyCtx = createContext<{ markDirty: () => void }>({ markDirty: () => undefined });
export const useDirty = () => useContext(DirtyCtx);

export function Spinner() {
  return <span aria-hidden className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />;
}

/**
 * Wraps a server action with pending state, an always-visible result message
 * and an unsaved-changes guard. The form is submitted by hand instead of via
 * the form `action` prop, so that every save reports what happened: a silent
 * no-op is what makes the panel look like it ignored an edit.
 * Editors with custom state call `useDirty().markDirty()`.
 */
export function AdminForm({ action, children, submitLabel = "Save changes", onSuccess, hideBar = false, sticky = true, className = "" }: {
  action: (prev: ActionResult, fd: FormData) => Promise<ActionResult>;
  children: ReactNode;
  submitLabel?: string;
  onSuccess?: (r: NonNullable<ActionResult>) => void;
  hideBar?: boolean;
  sticky?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const markDirty = useCallback(() => {
    setDirty(true);
    setResult(null);
  }, []);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const r = await action(null, fd);
        if (!r) return;
        setResult({ ok: r.ok, message: r.message });
        if (r.ok) {
          setDirty(false);
          if (onSuccess) onSuccess(r);
          else router.refresh();
        }
      } catch (error) {
        const expired = error instanceof Error && /not authoris/i.test(error.message);
        setResult({
          ok: false,
          message: expired
            ? "Your admin session has expired. Sign in again to save changes."
            : "The change could not be saved. Please try again.",
        });
      }
    });
  };

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const status = pending
    ? { text: "Saving…", tone: "text-muted" }
    : result
      ? { text: result.message, tone: result.ok ? "text-emerald-700" : "text-red-700" }
      : dirty
        ? { text: "You have unsaved changes.", tone: "text-amber-700" }
        : { text: "No unsaved changes.", tone: "text-muted" };

  return (
    <DirtyCtx.Provider value={{ markDirty }}>
      <form onSubmit={onSubmit} onChange={markDirty} className={className}>
        {children}
        {!hideBar && (
          <div className={sticky ? "sticky bottom-0 z-20 -mx-4 mt-8 flex items-center justify-between gap-4 border-t border-line bg-paper/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8" : "mt-6 flex items-center justify-between gap-4 border-t border-line pt-4"}>
            <p className={`text-sm ${status.tone}`} role="status" aria-live="polite">
              {status.text}
            </p>
            <button type="submit" disabled={pending} className="btn btn-accent !min-h-10 min-w-36">
              {pending && <Spinner />} {submitLabel}
            </button>
          </div>
        )}
      </form>
    </DirtyCtx.Provider>
  );
}

export function SubmitButton({ children, className = "btn btn-primary !min-h-10", pending: p }: { children: ReactNode; className?: string; pending?: boolean }) {
  return (
    <button type="submit" disabled={p} className={className}>
      {p && <Spinner />} {children}
    </button>
  );
}
