import Link from "next/link";
import { contactLinks, cvInfo, getContent, getNav } from "@/lib/data";
import { BrandMark } from "./Logo";
import { SmartLink } from "./ui";

export async function Footer() {
  const [c, nav] = await Promise.all([getContent(), getNav()]);
  const links = contactLinks(c);
  const cv = cvInfo(c);
  const year = new Date().getFullYear();
  const contacts = [links.email, links.whatsapp, links.github, links.linkedin].filter(Boolean) as { label: string; href: string }[];
  return (
    <footer className="bg-night text-paper">
      <div className="wrap grid gap-10 py-10 md:grid-cols-12 md:gap-10 md:py-12">
        <div className="md:col-span-4">
          <div className="flex items-center gap-3">
            <BrandMark url={c["site.logo_url"]} text={c["site.logo_text"]} dark />
            <span className="font-[family-name:var(--font-wordmark)] text-[1.15rem] font-bold leading-none tracking-[-0.025em]">{c["site.name"]}</span>
          </div>
          <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-white/60">{c["footer.intro"]}</p>
          {links.location && <p className="eyebrow mt-6 !text-white/50">{links.location}</p>}
        </div>
        <nav aria-label={c["a11y.footer_nav"]} className="md:col-span-3 md:col-start-6">
          <h2 className="eyebrow mb-5 !text-white/45">{c["footer.nav_title"]}</h2>
          <ul className="space-y-3.5">
            {nav.map((n) => (
              <li key={n.id}><Link href={n.href} className="link-underline text-[0.95rem] text-white/85 hover:text-white">{n.label}</Link></li>
            ))}
            {cv && <li><a href={cv.url} target="_blank" rel="noopener noreferrer" className="link-underline text-[0.95rem] text-white/85">{cv.label}</a></li>}
          </ul>
        </nav>
        <div className="md:col-span-3 md:col-start-10">
          <h2 className="eyebrow mb-5 !text-white/45">{c["footer.contact_title"]}</h2>
          <ul className="space-y-3.5">
            {contacts.map((l) => (
              <li key={l.href}><SmartLink href={l.href} className="link-underline break-all text-[0.95rem] text-white/85 hover:text-white">{l.label}</SmartLink></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-2 py-5 text-[0.8rem] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {c["site.name"]}. {c["footer.rights"]}</p>
          <p>{c["footer.note"]}</p>
        </div>
      </div>
    </footer>
  );
}
