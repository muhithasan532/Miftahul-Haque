import Link from "next/link";
import type { Project } from "@/db/schema";
import { Reveal } from "./Reveal";
import { Arrow, Shot, SmartLink, StatusBadge } from "./ui";

type Labels = { caseStudy: string; live: string; role?: string; technologies: string };
type Variant = "feature" | "pair" | "split";

const num = (i: number) => String(i + 1).padStart(2, "0");

export function ProjectCard({
  project,
  index,
  variant,
  labels,
  priority = false,
}: {
  project: Project;
  index: number;
  variant: Variant;
  labels: Labels;
  priority?: boolean;
}) {
  const href = `/work/${project.slug}`;
  const feature = variant === "feature";

  const info = (
    <div className={feature ? "flex flex-col justify-center gap-6" : "mt-6"}>
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="font-mono text-xs text-accent">{num(index)}</span>
          <span className="eyebrow !text-muted">{project.category}</span>
          <StatusBadge status={project.status} />
        </div>
        <h3
          className={`display text-balance ${
            feature ? "text-[clamp(1.8rem,3vw,2.6rem)]" : "text-[clamp(1.35rem,2vw,1.75rem)]"
          }`}
        >
          <Link href={href} className="transition-colors hover:text-accent">
            {project.title}
          </Link>
        </h3>
        {feature && labels.role && project.role && (
          <p className="mt-4 text-[0.9rem] leading-relaxed text-muted">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-ink">{labels.role}</span>
            {" — "}
            {project.role}
          </p>
        )}
        <p className={`${feature ? "mt-4" : "mt-3"} text-[0.94rem] leading-relaxed text-muted`}>
          {project.summary}
        </p>
        {project.tags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label={labels.technologies}>
            {project.tags.slice(0, 4).map((t) => <li key={t} className="tag">{t}</li>)}
          </ul>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href={href} className="group inline-flex items-center gap-2 text-[0.92rem] font-medium text-ink">
          <span className="link-underline">{labels.caseStudy}</span>
          <Arrow className="transition-transform group-hover:translate-x-1" />
        </Link>
        {project.liveUrl && (
          <SmartLink
            href={project.liveUrl}
            className="inline-flex items-center gap-1.5 text-[0.88rem] text-muted transition-colors hover:text-accent"
          >
            {labels.live} <Arrow dir="up-right" />
          </SmartLink>
        )}
      </div>
    </div>
  );

  const image = (
    <Link href={href} className="group block" aria-label={`${labels.caseStudy}: ${project.title}`} tabIndex={-1}>
      <div className="transition-transform duration-500 group-hover:-translate-y-1">
        <Shot
          src={project.coverUrl}
          alt={project.coverAlt || project.title}
          url={project.liveUrl}
          priority={priority}
          sizes={feature ? "(min-width: 1024px) 62vw, 100vw" : "(min-width: 1024px) 46vw, 100vw"}
        />
      </div>
    </Link>
  );

  if (feature) {
    return (
      <article className="grid gap-8 md:grid-cols-12 md:items-center md:gap-12">
        <div className="md:col-span-8">{image}</div>
        <div className="md:col-span-4">{info}</div>
      </article>
    );
  }

  return <article>{image}{info}</article>;
}

/**
 * Editorial composition: one dominant feature, then two balanced pairs with
 * deliberately offset rhythm. Project data and order come from the CMS.
 */
export function ProjectShowcase({ projects, labels }: { projects: Project[]; labels: Labels }) {
  if (!projects.length) return null;
  const [first, ...rest] = projects;
  let counter = 1;

  return (
    <div className="space-y-16 md:space-y-24">
      <Reveal>
        <ProjectCard project={first} index={0} variant="feature" labels={labels} priority />
      </Reveal>

      {[rest.slice(0, 2), rest.slice(2, 4)].map((group, g) => {
        if (!group.length) return null;
        const start = counter;
        counter += group.length;
        return (
          <div key={g} className="grid gap-12 md:grid-cols-2 md:gap-10">
            {group.map((project, i) => (
              <Reveal
                key={project.id}
                delay={i * 60}
                className={(g === 0 && i === 1) || (g === 1 && i === 0) ? "md:mt-14" : ""}
              >
                <ProjectCard project={project} index={start + i} variant="pair" labels={labels} />
              </Reveal>
            ))}
          </div>
        );
      })}
    </div>
  );
}
