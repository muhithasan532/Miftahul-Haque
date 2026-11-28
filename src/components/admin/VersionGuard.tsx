"use client";

import { useEffect } from "react";

/**
 * A new deployment gives the admin panel new server-action IDs. A tab opened
 * before that deployment keeps sending the old ones, and every save is then
 * rejected before it reaches the database — the panel looked like it ignored
 * the edit. This quietly reloads the tab once a newer deployment is live, but
 * only when the editor is visible and no form has unsaved changes.
 */
export function VersionGuard({ build }: { build: string }) {
  useEffect(() => {
    if (!build) return;
    let stopped = false;

    const check = async () => {
      if (stopped || document.visibilityState !== "visible") return;
      if (document.documentElement.dataset.adminDirty === "1") return;
      try {
        const res = await fetch("/api/admin/version", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { build?: string };
        if (!stopped && data.build && data.build !== build) window.location.reload();
      } catch {
        /* offline or the request was interrupted: try again on the next tick. */
      }
    };

    check();
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, 60_000);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
  }, [build]);

  return null;
}
