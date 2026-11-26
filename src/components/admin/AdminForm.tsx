"use client";

import { createContext, useCallback, useContext, useEffect, useState, useActionState, type ReactNode } from "react";

export type ActionResult = { ok: boolean; message: string; id?: number } | null;

const DirtyCtx = createContext<{ markDirty: () => void }>({ markDirty: () => undefined });
export const useDirty = () => useContext(DirtyCtx);

export function Spinner() {
  return <span aria-hidden className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />;
}

/**
 * Wraps a server action with pending state, toast notifications and an
 * unsaved-changes guard. Editors with custom state call `useDirty().markDirty()`.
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
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; message: string } | null>(null);
  const markDirty = useCallback(() => setDirty(true), []);

  const wrapped = async (prev: ActionResult, fd: FormData) => {
    const r = await action(prev, fd);
    if (r) {
      setToast({ ok: r.ok, message: r.message });
      setTimeout(() => setToast(null), 5000);
      if (r.ok) {
        setDirty(false);
        onSuccess?.(r);
      }
    }
    return r;
  };
  const [, formAction, pending] = useActionState(wrapped, null as ActionResult);

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  return (
    <DirtyCtx.Provider value={{ markDirty }}>
      <form action={formAction} onChange={markDirty} className={className}>
        {children}
        {!hideBar && (
          <div className={sticky ? "sticky bottom-0 z-20 -mx-4 mt-8 flex items-center justify-between gap-4 border-t border-line bg-paper/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8" : "mt-6 flex items-center justify-between gap-4 border-t border-line pt-4"}>
            <p className={`text-sm ${dirty ? "text-amber-700" : "text-muted"}`} aria-live="polite">
              {pending ? "Saving…" : dirty ? "You have unsaved changes." : "All changes saved."}
            </p>
            <button type="submit" disabled={pending} className="btn btn-accent !min-h-10 min-w-36">
              {pending && <Spinner />} {submitLabel}
            </button>
          </div>
        )}
      </form>
      {toast && (
        <div role="status" aria-live="polite" className={`fixed bottom-24 right-4 z-50 max-w-sm rounded-lg px-4 py-3 text-sm text-white shadow-lg md:right-8 ${toast.ok ? "bg-emerald-600" : "bg-red-600"}`}>
          {toast.message}
        </div>
      )}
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
