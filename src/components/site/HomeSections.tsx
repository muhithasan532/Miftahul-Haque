import Link from "next/link";
import type { homeSections, processSteps, services, skills, skillGroups } from "@/db/schema";
import { paragraphs, type Content } from "@/lib/data";
import { Arrow, SectionHeading, SmartLink } from "./ui";
import { Reveal } from "./Reveal";

type HomeSection = typeof homeSections.$inferSelect;
type Service = typeof services.$inferSelect;
type ProcessStep = typeof processSteps.$inferSelect;
type SkillGroup = typeof skillGroups.$inferSelect & { skills: (typeof skills.$inferSelect)[] };

const num = (i: number) => String(i + 1).padStart(2, "0");

export function SectionIntro({
  eyebrow,
  title,
  description,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={`grid gap-6 md:grid-cols-12 md:items-end ${className}`}>
      <div className="md:col-span-7">
        {eyebrow && (
          <p className="eyebrow mb-4">{eyebrow}</p>
        )}
        <h2 className="display text-[clamp(1.9rem,3.6vw,3rem)] text-balance">{title}</h2>
      </div>
      {description && (
        <p className="max-w-xl text-[0.96rem] leading-relaxed text-muted md:col-span-4 md:col-start-9">
          {description}
        </p>
      )}
    </div>
  );
}

/** Typography-led hero. No project collage — work is presented once, below. */
export function HeroSection({ c, services }: { c: Content; services: Service[] }) {
  return (
    <section className="wrap pb-14 pt-16 md:pb-20 md:pt-24">
      <p className="eyebrow hero-in">{c["hero.eyebrow"]}</p>

      <h1 className="display hero-in mt-6 max-w-[17ch] text-[clamp(2.4rem,6.2vw,5.4rem)] text-balance [animation-delay:60ms]">
        {c["hero.headline"]}
      </h1>

      <div className="mt-10 grid gap-10 md:mt-12 md:grid-cols-12 md:gap-12">
        <div className="hero-in md:col-span-7 [animation-delay:140ms]">
          <p className="max-w-2xl text-[1.05rem] leading-relaxed text-muted md:text-[1.12rem]">
            {c["hero.description"]}
          </p>
          <div className="hero-in mt-7 flex flex-wrap items-center gap-3 [animation-delay:220ms]">
            <SmartLink href={c["hero.cta_primary_href"]} className="btn btn-primary">
              {c["hero.cta_primary_label"]} <Arrow />
            </SmartLink>
            <SmartLink href={c["hero.cta_secondary_href"]} className="btn btn-ghost">
              {c["hero.cta_secondary_label"]}
            </SmartLink>
          </div>
        </div>

        {services.length > 0 && (
          <aside className="hero-in md:col-span-4 md:col-start-9 [animation-delay:300ms]">
            <ul>
              {services.slice(0, 4).map((sv) => (
                <li key={sv.id} className="border-b border-line py-3 text-[0.95rem] leading-snug text-ink">
                  {sv.title}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </section>
  );
}

export function CapabilitiesSection({ s, items }: { s: HomeSection; items: Service[] }) {
  if (!items.length) return null;
  return (
    <section id="services" className="border-y border-line bg-surface">
      <div className="wrap py-24 md:py-32">
        <SectionHeading eyebrow={s.eyebrow} title={s.title} description={s.description} className="mb-16" />
        <div className="grid border-l border-t border-line sm:grid-cols-2">
          {items.map((item, i) => (
            <Reveal key={item.id} delay={i * 60} className="group border-b border-r border-line p-8 transition-colors hover:bg-paper md:p-12">
              <span className="font-mono text-xs text-accent">{num(i)}</span>
              <h3 className="mt-6 text-2xl font-semibold tracking-tight text-balance md:text-[1.7rem]">{item.title}</h3>
              <p className="mt-4 max-w-md leading-relaxed text-muted">{item.description}</p>
              {item.items.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2">
                  {item.items.map((it) => <li key={it} className="tag">{it}</li>)}
                </ul>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TechnologiesSection({ s, groups, note }: { s: HomeSection; groups: SkillGroup[]; note?: string }) {
  if (!groups.length) return null;
  return (
    <section id="technologies" className="wrap section-pad">
      <SectionIntro eyebrow={s.eyebrow} title={s.title} description={s.description} className="mb-8 sm:mb-12" />
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-10 lg:grid-cols-4">
        {groups.map((g) => (
          <div key={g.id} className="rounded-xl border border-line bg-surface p-5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
            <h3 className="border-b border-ink pb-3 font-mono text-[0.72rem] uppercase tracking-[0.13em] text-ink">
              {g.name}
            </h3>
            <ul className="pt-1">
              {g.skills.map((sk) => (
                <li key={sk.id} className="border-b border-line py-2 text-[0.92rem] text-muted last:border-b-0 sm:last:border-b">
                  {sk.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {note && <p className="mt-6 max-w-2xl text-[0.84rem] text-muted sm:mt-8">{note}</p>}
    </section>
  );
}

export function ProcessSection({ s, steps }: { s: HomeSection; steps: ProcessStep[] }) {
  if (!steps.length) return null;
  return (
    <section id="process" className="border-y border-line bg-surface">
      <div className="wrap py-24 md:py-32">
        <SectionHeading eyebrow={s.eyebrow} title={s.title} description={s.description} className="mb-9 sm:mb-16" />
        <ol className="grid gap-3 sm:grid-cols-2 sm:gap-x-12 sm:gap-y-12 lg:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.id} className="rounded-xl border border-line bg-surface p-5 sm:rounded-none sm:border-0 sm:border-t sm:border-ink sm:bg-transparent sm:p-0 sm:pt-5">
              <span className="font-mono text-sm text-accent">{num(i)}</span>
              <h3 className="mt-2 text-xl font-semibold tracking-tight sm:mt-3">{step.title}</h3>
              <p className="mt-2 max-w-xs leading-relaxed text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function AboutSection({ s, c }: { s: HomeSection; c: Content }) {
  const paras = paragraphs(c["home.about.body"]);
  return (
    <section id="about" className="wrap py-24 md:py-32">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="eyebrow mb-4">{s.eyebrow}</p>
          <h2 className="display text-[clamp(2rem,4.2vw,3.2rem)] text-balance">{s.title}</h2>
          {s.description && <p className="mt-5 text-muted">{s.description}</p>}
        </div>
        <div className="md:col-span-6 md:col-start-7">
          {paras.map((p, i) => (
            <p key={i} className={i === 0 ? "text-[1.35rem] leading-snug tracking-tight text-ink" : "mt-5 leading-relaxed text-muted"}>{p}</p>
          ))}
          <Link href="/about" className="group mt-9 inline-flex items-center gap-2 font-medium">
            <span className="link-underline">{c["home.about.link_label"]}</span>
            <Arrow className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
