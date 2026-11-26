import type { Metadata } from "next";
import { getContent, getProcess, getSkillGroups, paragraphs } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { ContactCta } from "@/components/site/ContactCta";
import { Reveal } from "@/components/site/Reveal";

export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("about", "/about");
}

export default async function AboutPage() {
  const [c, groups, process] = await Promise.all([getContent(), getSkillGroups(), getProcess()]);
  const blocks = [1, 2, 3, 4, 5, 6]
    .map((n) => ({ n, heading: c[`aboutpage.s${n}.heading`], body: c[`aboutpage.s${n}.body`] }))
    .filter((b) => b.heading || b.body);

  return (
    <>
      <section className="wrap pb-16 pt-14 md:pb-24 md:pt-24">
        <p className="eyebrow mb-6">{c["aboutpage.eyebrow"]}</p>
        <h1 className="display max-w-5xl text-[clamp(2.4rem,6.5vw,5.6rem)] text-balance">{c["aboutpage.heading"]}</h1>
        <p className="mt-10 max-w-2xl text-xl leading-relaxed text-muted">{c["aboutpage.intro"]}</p>
      </section>

      <section className="wrap border-t border-ink">
        {blocks.map((b) => (
          <Reveal key={b.n}>
            <div className="grid gap-6 border-b border-line py-12 md:grid-cols-12 md:py-16">
              <div className="flex items-baseline gap-4 md:col-span-4">
                <span className="font-mono text-xs text-accent">{String(b.n).padStart(2, "0")}</span>
                <h2 className="text-2xl font-semibold tracking-tight">{b.heading}</h2>
              </div>
              <div className="prose-mh text-[1.06rem] md:col-span-7 md:col-start-6">
                {paragraphs(b.body).map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </div>
          </Reveal>
        ))}
      </section>

      <section className="mt-24 border-y border-line bg-surface">
        <div className="wrap py-20 md:py-24">
          <h2 className="display mb-12 text-3xl md:text-5xl">{c["aboutpage.skills_heading"]}</h2>
          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {groups.map((g) => (
              <div key={g.id}>
                <h3 className="eyebrow !text-ink mb-4 border-b border-ink pb-3">{g.name}</h3>
                <ul>{g.skills.map((s) => <li key={s.id} className="border-b border-line py-2.5 text-[0.95rem]">{s.name}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-20 md:py-24">
        <h2 className="display mb-12 text-3xl md:text-5xl">{c["aboutpage.process_heading"]}</h2>
        <ol className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {process.map((p, i) => (
            <li key={p.id} className="border-t border-ink pt-5">
              <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-xl font-semibold tracking-tight">{p.title}</h3>
              <p className="mt-2 max-w-xs leading-relaxed text-muted">{p.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <ContactCta c={c} heading={c["aboutpage.cta_heading"]} description={c["case.cta_text"]} />
    </>
  );
}
