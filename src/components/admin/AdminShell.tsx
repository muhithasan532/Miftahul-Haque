"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BrandMark } from "@/components/site/Logo";

export type AdminLink = { href: string; label: string; badge?: number };

export function AdminShell({ links, email, logout, logoUrl, monogram, children }: { links: AdminLink[]; email: string; logout: () => Promise<void>; logoUrl: string; monogram: string; children: ReactNode }) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const setOpen = (fn: (v: boolean) => boolean) => setOpenPath(fn(open) ? pathname : null);

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav aria-label="Admin" className="flex flex-col gap-0.5">
      {links.map((l) => (
        <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined} className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors ${isActive(l.href) ? "bg-white/10 font-medium text-white" : "text-white/65 hover:bg-white/5 hover:text-white"}`}>
          {l.label}
          {!!l.badge && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-white">{l.badge}</span>}
        </Link>
      ))}
    </nav>
  );

  const footer = (
    <div className="mt-6 border-t border-white/10 pt-4">
      <p className="truncate px-3 text-xs text-white/45">{email}</p>
      <div className="mt-3 flex flex-col gap-0.5">
        <Link href="/" target="_blank" className="rounded-lg px-3 py-2 text-sm text-white/65 hover:bg-white/5 hover:text-white">View website ↗</Link>
        <form action={logout}><button type="submit" className="w-full rounded-lg px-3 py-2 text-left text-sm text-white/65 hover:bg-white/5 hover:text-white">Sign out</button></form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper md:grid md:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col overflow-y-auto bg-night p-4 md:flex">
        <Link href="/admin" className="mb-6 flex items-center gap-3 px-2 py-2 text-white">
          <BrandMark url={logoUrl} text={monogram} dark size={32} />
          <span className="text-sm font-semibold">Portfolio CMS</span>
        </Link>
        {nav}
        <div className="mt-auto">{footer}</div>
      </aside>

      <div className="sticky top-0 z-40 flex items-center justify-between bg-night px-4 py-3 text-white md:hidden">
        <Link href="/admin" className="flex items-center gap-3"><BrandMark url={logoUrl} text={monogram} dark size={30} /><span className="text-sm font-semibold">Portfolio CMS</span></Link>
        <button type="button" aria-expanded={open} aria-label="Toggle admin menu" onClick={() => setOpen((v) => !v)} className="rounded-lg border border-white/20 px-3 py-2 text-sm">{open ? "Close" : "Menu"}</button>
      </div>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-[57px] z-30 overflow-y-auto bg-night p-4 md:hidden">
          {nav}
          {footer}
        </div>
      )}

      <div className="min-w-0 px-4 py-8 md:px-8 md:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </div>
    </div>
  );
}
