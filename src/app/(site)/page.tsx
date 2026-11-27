import Link from "next/link";
import type { Metadata } from "next";
import { contactLinks, getContent, getProcess, getPublishedProjects, getSections, getServices, getSkillGroups, siteUrl } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { Arrow } from "@/components/site/ui";
import { ProjectShowcase } from "@/components/site/ProjectCard";
import { ContactCta } from "@/components/site/ContactCta";
import { AboutSection, CapabilitiesSection, HeroSection, ProcessSection, SectionIntro, TechnologiesSection } from "@/components/site/HomeSections";

export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("home", "");
}

export default async function HomePage() {
  const [c, sections, featured, services, groups, process] = await Promise.all([
    getContent(),
    getSections(),
    getPublishedProjects({ featured: true }),
    getServices(),
    getSkillGroups(),
    getProcess(),
  ]);
  const links = contactLinks(c);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: c["site.name"],
    jobTitle: c["site.role"],
    url: siteUrl(c),
    email: links.email ? `mailto:${c["contact.email"]}` : undefined,
    address: links.location ? { "@type": "PostalAddress", addressLocality: links.location } : undefined,
    sameAs: [links.github?.href, links.linkedin?.href].filter(Boolean),
  };

  const section = (key: string) => sections.find((s) => s.key === key && s.visible);
  const work = section("work");
  const capabilities = section("services");
  const technologies = section("tech");
  const processSection = section("process");
  const about = section("about");
  const contact = section("contact");

  const labels = {
    caseStudy: c["home.view_case_study"],
    live: c["home.visit_live"],
    role: c["workpage.case.role"],
    technologies: c["a11y.technologies"],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <HeroSection c={c} />

      {work && (
        <section id="work" className="wrap pb-16 pt-10 md:pb-24 md:pt-14">
          <SectionIntro eyebrow={work.eyebrow} title={work.title} className="mb-6" />
          {work.description && (
            <p className="mb-12 max-w-3xl border-l-2 border-accent/40 pl-5 text-[1.02rem] leading-relaxed text-muted md:mb-16">
              {work.description}
            </p>
          )}
          <ProjectShowcase projects={featured.slice(0, 5)} labels={labels} />
          <div className="mt-16 flex justify-center">
            <Link href="/work" className="btn btn-ghost">
              {c["home.view_all_work"]} <Arrow />
            </Link>
          </div>
        </section>
      )}

      {capabilities && <CapabilitiesSection s={capabilities} items={services} />}
      {technologies && <TechnologiesSection s={technologies} groups={groups} note={c["home.skills_note"]} c={c} />}
      {processSection && <ProcessSection s={processSection} steps={process} />}
      {about && <AboutSection s={about} c={c} />}
      {contact && (
        <ContactCta c={c} heading={contact.title} description={contact.description} eyebrow={contact.eyebrow} />
      )}
    </>
  );
}
