import Link from "next/link";
import { cvInfo, getContent, getNav } from "@/lib/data";
import { BrandMark } from "./Logo";
import { HeaderNav } from "./HeaderNav";

export async function Header() {
  const [c, nav] = await Promise.all([getContent(), getNav()]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-white">
        {c["a11y.skip"]}
      </a>
      <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/90 backdrop-blur-md">
        <div className="wrap flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3" aria-label={`${c["site.name"]} — ${c["a11y.home_link"]}`}>
            <BrandMark url={c["site.logo_url"]} text={c["site.logo_text"]} />
            <span className="font-[family-name:var(--font-wordmark)] text-[1.3rem] font-bold leading-none tracking-[-0.025em] md:text-[1.45rem]">{c["site.name"]}</span>
          </Link>
          <HeaderNav
            items={nav.map((n) => ({ label: n.label, href: n.href }))}
            cv={cvInfo(c)}
            ctaLabel={c["site.nav_cta_label"]}
            labels={{ open: c["a11y.open_menu"], close: c["a11y.close_menu"], primary: c["a11y.primary_nav"], mobile: c["a11y.mobile_nav"] }}
          />
        </div>
      </header>
    </>
  );
}
