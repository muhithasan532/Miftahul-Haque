"use client";

import type { ReactNode } from "react";

/** Submit button that asks for confirmation before a destructive action runs. */
export function ConfirmSubmit({ message, children, className = "btn btn-ghost !min-h-9 !px-3 !text-sm !text-red-600" }: { message: string; children: ReactNode; className?: string }) {
  return (
    <button type="submit" className={className} onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
