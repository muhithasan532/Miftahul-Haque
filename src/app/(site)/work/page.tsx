import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getContent, getPublishedProjects } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { Arrow, StatusBadge } from "@/components/site/ui";
import { ProjectShowcase } from "@/components/site/ProjectCard";
import { ContactCta } from "@/components/site/ContactCta";

export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("work", "/work");
}

export default async function WorkPage() {
  const [c, all] = await Promise.all([getContent(), getPublishedProjects()]);
  const featured = all.filter((p) => p.featured);
  const archive = all.filter((p) => !p.featured);
  const labels = { caseStudy: c["home.view_case_study"], live: c["home.visit_live"], technologies: c["a11y.technologies"] };

  return (
    <>
      <section className="wrap pb-20 pt-14 md:pb-28 md:pt-24">
        <p className="eyebrow mb-6">{c["workpage.eyebrow"]} · {String(all.length).padStart(2, "0")} {c["workpage.count_label"]}</p>
        <h1 className="display max-w-4xl text-[clamp(2.4rem,6.5vw,5.6rem)] text-balance">{c["workpage.heading"]}</h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">{c["workpage.intro"]}</p>
      </section>

      <section className="wrap pb-16 md:pb-24">
        {featured.length > 0 ? <ProjectShowcase projects={featured} labels={labels} /> : <p className="text-muted">{c["workpage.no_featured"]}</p>}
      </section>

      {archive.length > 0 && (
        <section className="border-t border-line bg-surface">
          <div className="wrap py-20 md:py-24">
            <h2 className="display mb-8 text-3xl md:text-4xl">{c["workpage.archive_heading"]}</h2>
            <ul className="border-t border-ink">
              {archive.map((p) => (
                <li key={p.id} className="border-b border-line">
                  <Link href={`/work/${p.slug}`} className="group grid items-center gap-6 py-8 md:grid-cols-12 md:py-10">
                    <div className="md:col-span-3">
                      {p.coverUrl && <Image src={p.coverUrl} alt={p.coverAlt || p.title} width={720} height={450} sizes="(min-width: 768px) 25vw, 100vw" className="h-auto w-full rounded-md border border-line" />}
                    </div>
                    <div className="md:col-span-7">
                      <div className="mb-2 flex flex-wrap gap-4"><span className="eyebrow">{p.category}</span><StatusBadge status={p.status} /></div>
                      <h3 className="text-2xl font-semibold tracking-tight transition-colors group-hover:text-accent">{p.title}</h3>
                      <p className="mt-2 max-w-xl text-muted">{p.summary}</p>
                    </div>
                    <div className="md:col-span-2 md:text-right"><Arrow className="inline transition-transform group-hover:translate-x-1" /></div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <ContactCta c={c} heading={c["case.cta_heading"]} description={c["case.cta_text"]} />
    </>
  );
}
