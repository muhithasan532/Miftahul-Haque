import type { Metadata } from "next";
import { contactLinks, getContent, lines } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { SmartLink } from "@/components/site/ui";
import { ContactForm } from "./ContactForm";

export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("contact", "/contact");
}

export default async function ContactPage() {
  const c = await getContent();
  const l = contactLinks(c);
  const rows = [
    l.email && { k: c["contactpage.label_email"], ...l.email },
    l.whatsapp && { k: c["contactpage.label_whatsapp"], ...l.whatsapp },
    l.github && { k: c["contactpage.label_github"], ...l.github },
    l.linkedin && { k: c["contactpage.label_linkedin"], ...l.linkedin },
  ].filter(Boolean) as { k: string; label: string; href: string }[];

  return (
    <section className="wrap pb-24 pt-14 md:pt-24">
      <p className="eyebrow mb-6">{c["contactpage.eyebrow"]}</p>
      <h1 className="display max-w-4xl text-[clamp(2.4rem,6.5vw,5.6rem)] text-balance">{c["contactpage.heading"]}</h1>

      <div className="mt-14 grid gap-14 md:mt-20 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="text-lg leading-relaxed text-muted">{c["contactpage.intro"]}</p>
          <dl className="mt-10 border-t border-ink">
            {rows.map((r) => (
              <div key={r.k} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                <dt className="eyebrow">{r.k}</dt>
                <dd><SmartLink href={r.href} className="link-underline break-all text-right font-medium">{r.label}</SmartLink></dd>
              </div>
            ))}
            {l.location && (
              <div className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                <dt className="eyebrow">{c["contactpage.label_location"]}</dt>
                <dd className="text-right font-medium">{l.location}</dd>
              </div>
            )}
          </dl>
          {c["contact.availability"] && <p className="mt-6 text-sm text-muted">{c["contact.availability"]}</p>}
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <h2 className="mb-6 text-2xl font-semibold tracking-tight">{c["contactpage.form_title"]}</h2>
          <ContactForm
            projectTypes={lines(c["contactpage.project_types"])}
            budgets={lines(c["contactpage.budgets"])}
            submitLabel={c["contactpage.submit_label"]}
            successMessage={c["contactpage.success_message"]}
            labels={{
              name: c["contactpage.field_name"],
              email: c["contactpage.field_email"],
              projectType: c["contactpage.field_project_type"],
              budget: c["contactpage.field_budget"],
              message: c["contactpage.field_message"],
              optional: c["contactpage.field_optional"],
              selectProjectType: c["contactpage.select_project_type"],
              selectBudget: c["contactpage.select_budget"],
              messagePlaceholder: c["contactpage.message_placeholder"],
              sending: c["contactpage.sending"],
              successEyebrow: c["contactpage.success_eyebrow"],
              honeypot: c["a11y.honeypot"],
            }}
          />
        </div>
      </div>
    </section>
  );
}
