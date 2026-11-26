import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getContent, getProjectBySlug, getRelatedProjects, paragraphs, siteUrl } from "@/lib/data";
import { Arrow, Shot, SmartLink, StatusBadge } from "@/components/site/ui";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ContactCta } from "@/components/site/ContactCta";
import { Reveal } from "@/components/site/Reveal";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [data, c] = await Promise.all([getProjectBySlug(slug), getContent()]);
  if (!data) return { title: c["case.not_found_title"], robots: { index: false } };
  const { project } = data;
  const title = `${project.title} — ${c["case.title_suffix"]} | ${c["site.name"]}`;
  const url = `${siteUrl(c)}/work/${project.slug}`;
  return {
    title: { absolute: title },
    description: project.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description: project.summary,
      siteName: c["site.name"],
      images: project.coverUrl ? [{ url: project.coverUrl, width: 1440, height: 900, alt: project.coverAlt || project.title }] : [],
    },
    twitter: { card: "summary_large_image", title, description: project.summary, images: project.coverUrl ? [project.coverUrl] : [] },
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const data = await getProjectBySlug(slug);
  if (!data) notFound();
  const { project, features, sections, gallery } = data;
  const [c, related] = await Promise.all([getContent(), getRelatedProjects(project.id)]);
  const labels = { caseStudy: c["home.view_case_study"], live: c["home.visit_live"], technologies: c["a11y.technologies"] };

  return (
    <>
      <article>
        <header className="wrap pb-12 pt-10 md:pt-16">
          <Link href="/work" className="group inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
            <Arrow dir="left" className="transition-transform group-hover:-translate-x-1" /> {c["case.back"]}
          </Link>
          <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="eyebrow">{project.category}</span>
            <StatusBadge status={project.status} />
          </div>
          <h1 className="display mt-5 max-w-5xl text-[clamp(2.2rem,6vw,5rem)] text-balance">{project.title}</h1>
          {project.intro && <p className="mt-7 max-w-2xl text-xl leading-relaxed text-muted">{project.intro}</p>}
          <div className="mt-9 flex flex-wrap gap-3">
            {project.liveUrl && <SmartLink href={project.liveUrl} className="btn btn-primary">{c["case.live"]} <Arrow dir="up-right" /></SmartLink>}
            {project.repoUrl && <SmartLink href={project.repoUrl} className="btn btn-ghost">{c["case.repo"]} <Arrow dir="up-right" /></SmartLink>}
          </div>
        </header>

        <div className="wrap">
          <Shot src={project.coverUrl} alt={project.coverAlt || project.title} url={project.liveUrl} priority sizes="(min-width: 1360px) 1264px, 100vw" />
        </div>

        {/* Overview + role */}
        <section className="wrap grid gap-12 py-20 md:grid-cols-12 md:py-28">
          <div className="md:col-span-4">
            <h2 className="eyebrow mb-4">{c["case.overview"]}</h2>
            {project.role && (
              <div className="mt-8">
                <h3 className="eyebrow mb-3">{c["case.role"]}</h3>
                <p className="leading-relaxed">{project.role}</p>
              </div>
            )}
            {project.tags.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2">{project.tags.map((t) => <li key={t} className="tag">{t}</li>)}</ul>
            )}
          </div>
          <div className="prose-mh text-[1.08rem] md:col-span-7 md:col-start-6">
            {paragraphs(project.overview || project.summary).map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </section>

        {/* Features */}
        {features.length > 0 && (
          <section className="border-y border-line bg-surface">
            <div className="wrap py-20 md:py-28">
              <h2 className="display mb-12 text-3xl md:text-5xl">{c["case.features"]}</h2>
              <ul className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
                {features.map((f, i) => (
                  <li key={f.id} className="border-b border-r border-line p-7">
                    <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-4 text-lg font-semibold tracking-tight">{f.title}</h3>
                    {f.description && <p className="mt-2 leading-relaxed text-muted">{f.description}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Flexible case-study blocks */}
        {sections.map((s) => (
          <Reveal key={s.id}>
            {s.kind === "image" ? (
              <section className="wrap py-10 md:py-16">
                {s.heading && <h2 className="eyebrow mb-4">{s.heading}</h2>}
                <Shot src={s.imageUrl} alt={s.imageAlt || s.heading} sizes="(min-width: 1360px) 1264px, 100vw" />
                {s.body && <p className="mt-4 text-sm text-muted">{s.body}</p>}
              </section>
            ) : (
              <section className="wrap grid gap-8 border-b border-line py-16 last:border-0 md:grid-cols-12 md:py-20">
                <h2 className="display text-2xl md:col-span-4 md:text-3xl">{s.heading}</h2>
                <div className="md:col-span-7 md:col-start-6">
                  {s.body && <div className="prose-mh text-[1.05rem]">{paragraphs(s.body).map((p, i) => <p key={i}>{p}</p>)}</div>}
                  {s.items.length > 0 && (
                    <ul className="mt-2 space-y-3">
                      {s.items.map((it, i) => (
                        <li key={i} className="flex gap-4 border-b border-line pb-3 text-[1.02rem] leading-relaxed text-[#3a3d44]">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{it}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            )}
          </Reveal>
        ))}

        {/* Gallery */}
        {gallery.length > 0 && (
          <section className="wrap py-16 md:py-24">
            <h2 className="display mb-10 text-3xl md:text-4xl">{c["case.gallery"]}</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {gallery.map((g, i) => (
                <figure key={g.id} className={i === 0 && gallery.length % 2 === 1 ? "md:col-span-2" : ""}>
                  <Shot src={g.url} alt={g.alt || project.title} sizes={i === 0 && gallery.length % 2 === 1 ? "(min-width: 1360px) 1264px, 100vw" : "(min-width: 768px) 50vw, 100vw"} />
                  {g.caption && <figcaption className="mt-3 text-sm text-muted">{g.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}
      </article>

      {related.length > 0 && (
        <section className="border-t border-line bg-surface">
          <div className="wrap py-20 md:py-24">
            <h2 className="display mb-12 text-3xl md:text-4xl">{c["case.related"]}</h2>
            <div className="grid gap-12 md:grid-cols-2 md:gap-10">
              {related.map((p, i) => <ProjectCard key={p.id} project={p} index={i} variant="split" labels={labels} />)}
            </div>
          </div>
        </section>
      )}

      <ContactCta c={c} heading={c["case.cta_heading"]} description={c["case.cta_text"]} />
    </>
  );
}
