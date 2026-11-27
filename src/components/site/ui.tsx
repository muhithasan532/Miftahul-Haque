import Image from "next/image";
import Link from "next/link";
import { getContent } from "@/lib/data";
import type { ComponentProps, ReactNode } from "react";

export function Arrow({ className = "", dir = "right" }: { className?: string; dir?: "right" | "up-right" | "left" }) {
  const d = dir === "up-right" ? "M5 15L15 5M7 5h8v8" : dir === "left" ? "M16 10H4m5-5-5 5 5 5" : "M4 10h12m-5-5 5 5-5 5";
  return (
    <svg aria-hidden viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={d} />
    </svg>
  );
}

/** Internal links use next/link; external, mailto and tel links open normally. */
export function SmartLink({ href, children, ...rest }: { href: string; children: ReactNode } & Omit<ComponentProps<"a">, "href">) {
  const external = /^(https?:|mailto:|tel:)/.test(href);
  if (!external) return <Link href={href} {...rest}>{children}</Link>;
  const web = href.startsWith("http");
  return (
    <a href={href} {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
      {children}
    </a>
  );
}

export function SectionHeading({ eyebrow, title, description, className = "", children }: { eyebrow?: string; title: string; description?: string; className?: string; children?: ReactNode }) {
  return (
    <div className={`grid gap-6 md:grid-cols-12 md:items-end ${className}`}>
      <div className="md:col-span-8">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h2 className="display text-[clamp(2rem,4.6vw,3.6rem)] text-balance">{title}</h2>
      </div>
      {(description || children) && (
        <div className="md:col-span-4">
          {description && <p className="text-[0.98rem] leading-relaxed text-muted">{description}</p>}
          {children}
        </div>
      )}
    </div>
  );
}

/** One restrained numbering style for the whole site (no decorative blue digits). */
export function ItemIndex({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-mono text-[0.7rem] tracking-[0.12em] text-muted ${className}`}>
      <span className="h-px w-4 bg-line" aria-hidden />
      {String(n).padStart(2, "0")}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const live = /live/i.test(status);
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-ink">
      <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-emerald-500" : "bg-ink/30"}`} />
      {status}
    </span>
  );
}

export async function Shot({ src, alt, priority = false, sizes = "(min-width: 1024px) 60vw, 100vw", url, className = "" }: { src: string; alt: string; priority?: boolean; sizes?: string; url?: string; className?: string }) {
  const c = await getContent();
  const host = url ? url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") : "";
  return (
    <div className={`browser ${className}`}>
      <div className="browser-bar" aria-hidden>
        <i /><i /><i />
        {host && <span className="ml-3 truncate font-mono text-[0.65rem] text-muted">{host}</span>}
      </div>
      {src ? (
        <Image src={src} alt={alt} width={1440} height={900} sizes={sizes} priority={priority} className="block h-auto w-full" />
      ) : (
        <div className="aspect-[16/10] w-full bg-line" role="img" aria-label={c["a11y.no_image"]} />
      )}
    </div>
  );
}
