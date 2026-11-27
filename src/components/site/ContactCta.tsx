import { contactLinks, type Content } from "@/lib/data";
import { SmartLink } from "./ui";
import { Arrow } from "./ui";

export function ContactCta({ c, heading, description, eyebrow }: { c: Content; heading: string; description: string; eyebrow?: string }) {
  const links = contactLinks(c);
  return (
    <section className="bg-night text-paper">
      <div className="wrap py-9 md:pb-16 md:pt-16">
        <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-12">
          <div className="md:col-span-7">
            {eyebrow && <p className="eyebrow mb-5 !text-white/55">{eyebrow}</p>}
            <h2 className="display max-w-5xl text-[clamp(2.4rem,6vw,4.8rem)] text-balance">{heading}</h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/65">{description}</p>
          </div>
          <div className="flex w-full flex-col gap-3 md:col-span-5 md:w-auto md:-translate-x-24 md:translate-y-4 md:items-end">
            <SmartLink href={c["cta.primary_href"] || "/contact"} className="btn btn-light w-full md:w-auto">
              {c["cta.primary_label"]} <Arrow />
            </SmartLink>
            <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:flex-wrap md:justify-end">
              {links.email && <SmartLink href={links.email.href} className="btn btn-outline-light w-full md:w-auto">{c["cta.email_label"]}</SmartLink>}
              {links.whatsapp && <SmartLink href={links.whatsapp.href} className="btn btn-outline-light w-full md:w-auto">{c["cta.whatsapp_label"]}</SmartLink>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
