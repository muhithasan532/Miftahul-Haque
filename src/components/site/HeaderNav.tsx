"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type Item = { label: string; href: string };

export function HeaderNav({
  items,
  cv,
  ctaLabel,
  labels,
}: {
  items: Item[];
  cv: { url: string; label: string } | null;
  ctaLabel: string;
  labels: { open: string; close: string; primary: string; mobile: string };
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const close = () => setOpen(false);

  return (
    <>
      <nav aria-label={labels.primary} className="hidden items-center gap-1 md:flex">
        {items.map((i) => (
          <Link key={i.href + i.label} href={i.href} aria-current={active(i.href) ? "page" : undefined} className={`rounded-full px-4 py-2 text-[0.92rem] transition-colors hover:bg-black/5 ${active(i.href) ? "nav-link-active text-ink font-medium" : "text-muted hover:text-ink"}`}>
            {i.label}
          </Link>
        ))}
        {cv && (
          <a href={cv.url} target="_blank" rel="noopener noreferrer" className="rounded-full px-4 py-2 text-[0.92rem] text-muted hover:bg-black/5 hover:text-ink">
            {cv.label} ↗
          </a>
        )}
        <Link href="/contact" className="btn btn-primary ml-3 !min-h-10 !px-5 !py-2">{ctaLabel}</Link>
      </nav>

      <button
        type="button"
        className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface transition-colors hover:border-ink/30 md:hidden"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="relative block" style={{ width: 20, height: 18 }} aria-hidden>
          <span
            className="absolute left-0 rounded-full bg-ink transition-all duration-200"
            style={{ height: 2, width: 20, top: open ? 8 : 2, transform: open ? "rotate(45deg)" : "none" }}
          />
          <span
            className="absolute left-0 rounded-full bg-ink transition-all duration-200"
            style={{ height: 2, width: open ? 0 : 20, top: 8, opacity: open ? 0 : 1 }}
          />
          <span
            className="absolute left-0 rounded-full bg-ink transition-all duration-200"
            style={{ height: 2, width: 20, top: open ? 8 : 14, transform: open ? "rotate(-45deg)" : "none" }}
          />
        </span>
      </button>

      {open && typeof document !== "undefined" &&
        createPortal(
          <>
            <button type="button" aria-label={labels.close} onClick={close} className="fixed inset-0 z-30 bg-ink/20 md:hidden" />
            <div id="mobile-nav" className="menu-in fixed left-4 right-4 top-[4.5rem] z-40 max-h-[calc(100vh-5.5rem)] flex flex-col overflow-y-auto rounded-2xl border border-line bg-paper p-5 shadow-[0_18px_40px_rgba(0,0,0,0.14)] md:hidden">
              <nav aria-label={labels.mobile} className="flex flex-col divide-y divide-line">
                {items.map((i) => (
                  <Link key={i.href + i.label} href={i.href} onClick={close} aria-current={active(i.href) ? "page" : undefined} className="group flex items-center px-2 py-3">
                    <span className={`text-[1.25rem] font-semibold tracking-tight transition-colors ${active(i.href) ? "text-accent" : "text-ink group-hover:text-accent"}`}>{i.label}</span>
                  </Link>
                ))}
                {cv && (
                  <a href={cv.url} target="_blank" rel="noopener noreferrer" onClick={close} className="group flex items-center px-2 py-3">
                    <span className="text-[1.25rem] font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">{cv.label} ↗</span>
                  </a>
                )}
              </nav>
              <Link href="/contact" onClick={close} className="btn btn-primary mt-4 w-full">{ctaLabel}</Link>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
