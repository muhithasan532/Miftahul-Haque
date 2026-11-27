/**
 * Registry of every editable public text item. Defaults are written to the
 * database on first run; afterwards the database is the source of truth and
 * the admin panel edits the values by key.
 */
export type FieldType = "text" | "textarea" | "url" | "bool";

export type ContentField = {
  key: string;
  label: string;
  type: FieldType;
  group: string;
  default: string;
  help?: string;
};

export const CONTENT_GROUPS: Record<string, { title: string; description: string }> = {
  identity: { title: "Identity & brand", description: "Name, title and logo text used across the site and in metadata." },
  branding: { title: "Branding", description: "Logo and favicon images, managed from SEO & Settings." },
  hero: { title: "Hero", description: "The first thing visitors see on the homepage." },
  homeExtras: { title: "Homepage labels", description: "Small labels and links used inside homepage sections." },
  aboutPreview: { title: "About preview (homepage)", description: "Short introduction shown on the homepage." },
  contactCta: { title: "Contact call-to-action", description: "The closing section of the homepage." },
  contactInfo: { title: "Contact details & social links", description: "Used in the CTA, contact page, footer and structured data. Leave LinkedIn empty to hide it." },
  contactPage: { title: "Contact page", description: "Copy and options for the inquiry form." },
  aboutPage: { title: "About page", description: "Headings and paragraphs of the full About page." },
  workPage: { title: "Work pages", description: "Archive heading and case study labels." },
  footer: { title: "Footer", description: "Footer copy." },
  uiLabels: { title: "Shared labels & accessibility", description: "Skip link, screen-reader labels and small reusable labels used across pages." },
  system: { title: "System pages", description: "Text shown on utility pages such as the 404 screen." },
};

const t = (group: string, key: string, label: string, def: string, help?: string): ContentField => ({ key, label, type: "text", group, default: def, help });
const a = (group: string, key: string, label: string, def: string, help?: string): ContentField => ({ key, label, type: "textarea", group, default: def, help });
const u = (group: string, key: string, label: string, def: string, help?: string): ContentField => ({ key, label, type: "url", group, default: def, help });

export const CONTENT_FIELDS: ContentField[] = [
  // identity
  t("identity", "site.name", "Full name", "Miftahul Haque"),
  t("identity", "site.role", "Professional title", "Full-Stack Web Developer"),
  t("identity", "site.logo_text", "Logo monogram", "MH", "Two or three letters shown in the logo mark."),
  u("identity", "site.url", "Public website URL", "https://miftahul-haque.vercel.app", "Used for canonical URLs, the sitemap and social sharing."),
  t("identity", "site.nav_cta_label", "Header button label", "Let's Talk"),

  // branding (set from SEO & Settings → Branding, not the plain text form)
  t("branding", "site.logo_url", "Logo image URL", "", "Choose an image in SEO & Settings → Branding."),
  t("branding", "site.favicon_url", "Favicon image URL", "", "Choose an image in SEO & Settings → Branding."),

  // hero
  t("hero", "hero.eyebrow", "Eyebrow", "FULL-STACK WEB DEVELOPER · BANGLADESH"),
  a("hero", "hero.headline", "Headline", "I build thoughtful digital products, from first idea to production."),
  a("hero", "hero.description", "Supporting text", "I'm Miftahul Haque, a full-stack web developer focused on React and Next.js. I build custom websites, web applications, e-commerce experiences, and admin systems — combining thoughtful design with reliable engineering."),
  t("hero", "hero.cta_primary_label", "Primary button label", "Explore My Work"),
  t("hero", "hero.cta_primary_href", "Primary button link", "/work"),
  t("hero", "hero.cta_secondary_label", "Secondary button label", "Let's Talk"),
  t("hero", "hero.cta_secondary_href", "Secondary button link", "/contact"),
  t("hero", "hero.caption", "Screenshot caption", "Real screenshots from my live and concept projects", "Shown beneath the hero collage."),

  // home extras
  t("homeExtras", "home.view_all_work", "“View all work” label", "View all work"),
  t("homeExtras", "home.view_case_study", "“View case study” label", "View Case Study"),
  t("homeExtras", "home.visit_live", "“Visit live site” label", "Visit live site"),
  t("homeExtras", "home.skills_note", "Technologies note", "I choose tools by what a project needs, and I verify each one against real projects before listing it."),
  t("homeExtras", "tech.ai_eyebrow", "AI workflow eyebrow", "Ways of working"),
  t("homeExtras", "tech.ai_heading", "AI workflow heading", "AI-Assisted Engineering & Agentic Workflows"),
  a("homeExtras", "tech.ai_body", "AI workflow text", "I use AI coding agents to explore codebases, plan multi-step tasks, implement changes, debug problems, and accelerate development workflows. I review generated code, verify functionality, and remain responsible for the final implementation."),
  a("homeExtras", "tech.ai_items", "AI workflow skills", "Codebase exploration\nTask decomposition\nAgent-assisted implementation\nTool-assisted development\nDebugging\nRefactoring\nTest assistance\nCode review and validation\nGit-based change review", "One capability per line."),

  // about preview
  a("aboutPreview", "home.about.body", "Introduction text", "I'm a full-stack web developer based in Bangladesh, driven by the process of turning ideas into useful digital products.\n\nI enjoy solving problems through thoughtful design and custom development. My work covers frontend experiences, backend functionality, database integration, admin systems, and deployment.\n\nI primarily work with React and Next.js, while choosing supporting technologies according to what each project actually needs. I also work with WordPress and WooCommerce when they are the right fit.\n\nI believe a good website should not only look impressive. It should be useful, reliable, maintainable, and easy to manage.", "Separate paragraphs with a blank line."),
  t("aboutPreview", "home.about.link_label", "Link label", "Read the full story"),

  // contact cta
  t("contactCta", "cta.primary_label", "Primary button label", "Start a Conversation"),
  t("contactCta", "cta.primary_href", "Primary button link", "/contact"),
  t("contactCta", "cta.email_label", "Email button label", "Email Me"),
  t("contactCta", "cta.whatsapp_label", "WhatsApp button label", "WhatsApp"),

  // contact info
  t("contactInfo", "contact.email", "Email address", "miftahdev27@gmail.com"),
  t("contactInfo", "contact.whatsapp", "WhatsApp number", "+8801305342017", "International format, for example +8801XXXXXXXXX."),
  t("contactInfo", "contact.whatsapp_message", "WhatsApp pre-filled message", "Hi Miftahul, I found your portfolio and would like to talk about a project."),
  u("contactInfo", "contact.github", "GitHub profile URL", "https://github.com/miftah-dev"),
  u("contactInfo", "contact.linkedin", "LinkedIn profile URL", "", "Leave empty until you have a real profile URL."),
  t("contactInfo", "contact.location", "Location", "Rangpur, Bangladesh"),
  t("contactInfo", "contact.availability", "Availability note", "Open to remote roles, agency partnerships and freelance projects."),

  // contact page
  t("contactPage", "contactpage.heading", "Page heading", "Tell me about your project."),
  a("contactPage", "contactpage.intro", "Introduction", "Whether you need a website, a custom web application, or a developer to join your team, send me a few details and I'll reply by email. The more context you share about goals and timeline, the more useful my first answer will be."),
  t("contactPage", "contactpage.form_title", "Form heading", "Project inquiry"),
  t("contactPage", "contactpage.submit_label", "Submit button label", "Send Inquiry"),
  a("contactPage", "contactpage.success_message", "Success message", "Thank you — your message has arrived. I'll get back to you by email as soon as I can."),
  a("contactPage", "contactpage.project_types", "Project type options", "Business or institutional website\nWeb application or admin system\nE-commerce website\nWordPress / WooCommerce\nRemote job opportunity\nAgency partnership\nSomething else", "One option per line."),
  a("contactPage", "contactpage.budgets", "Budget range options", "Not sure yet\nUnder $500\n$500 – $1,500\n$1,500 – $5,000\n$5,000+", "One option per line. The field is optional for visitors."),

  // about page
  t("aboutPage", "aboutpage.heading", "Page heading", "A developer who cares how it looks and how it works."),
  a("aboutPage", "aboutpage.intro", "Introduction", "I'm Miftahul Haque, a full-stack web developer based in Rangpur, Bangladesh. I design, build and launch websites and web applications — and I like owning the whole path from first conversation to a live product."),
  t("aboutPage", "aboutpage.s1.heading", "Section 1 heading", "Who I am"),
  a("aboutPage", "aboutpage.s1.body", "Section 1 text", "I came to web development by building things. Each project taught me what the next one needed, and over time that habit turned into a practical full-stack skill set: interfaces, databases, authentication, content management and deployment.\n\nI work independently, communicate clearly, and prefer to deliver something complete rather than something that only looks good in a screenshot."),
  t("aboutPage", "aboutpage.s2.heading", "Section 2 heading", "What I build"),
  a("aboutPage", "aboutpage.s2.body", "Section 2 text", "Institutional and business websites, web applications with admin panels, e-commerce storefronts, and the backend that sits behind them. My strongest interest is custom products built with React and Next.js, where the design and the engineering are decided together.\n\nWhen WordPress and WooCommerce are the better fit for a client, I use them — I just don't force every project into the same tool."),
  t("aboutPage", "aboutpage.s3.heading", "Section 3 heading", "Why full-stack"),
  a("aboutPage", "aboutpage.s3.body", "Section 3 text", "A good interface depends on the data model behind it, and a good data model is only useful if someone can manage the content comfortably. Working across the whole stack lets me make those decisions together instead of handing problems from one layer to another.\n\nI care about visual quality and product thinking: clear hierarchy, honest content, sensible defaults and screens that make sense on a phone."),
  t("aboutPage", "aboutpage.s4.heading", "Section 4 heading", "How I choose technologies"),
  a("aboutPage", "aboutpage.s4.body", "Section 4 text", "I start with the requirements: who uses the product, who manages it, how often content changes and where it will be hosted. React and Next.js are my default for custom work. PostgreSQL covers most data needs. Hosting on Vercel or Netlify keeps deployment simple for small and mid-sized projects.\n\nIf a project is better served by something else, I choose that instead."),
  t("aboutPage", "aboutpage.s5.heading", "Section 5 heading", "How I learn new tools"),
  a("aboutPage", "aboutpage.s5.body", "Section 5 text", "I learn by building a small working version first, reading the documentation, and fixing what breaks. I also use AI tools for research, debugging and drafting code — they speed me up, but I stay responsible for the architecture, the review and the result.\n\nThat is how I pick up unfamiliar libraries and services quickly without guessing."),
  t("aboutPage", "aboutpage.s6.heading", "Section 6 heading", "Deployment and delivery"),
  a("aboutPage", "aboutpage.s6.body", "Section 6 text", "I take care of the practical parts too: environment configuration, database setup, domains and hosting, and a handover so that content can be managed without touching code. After launch I'm available for improvements and maintenance."),
  t("aboutPage", "aboutpage.skills_heading", "Technologies heading", "Tools and technologies"),
  t("aboutPage", "aboutpage.process_heading", "Process heading", "How a project usually runs"),
  t("aboutPage", "aboutpage.cta_heading", "Closing heading", "Want to work together?"),

  // work pages
  t("workPage", "workpage.heading", "Archive heading", "Selected projects and experiments."),
  a("workPage", "workpage.intro", "Archive introduction", "A mix of real institutional websites and personal concept projects. Each one is labelled honestly, with its real status and the technologies I can verify."),
  t("workPage", "workpage.archive_heading", "Archive section heading", "More projects"),
  t("workPage", "case.role", "Label: my role", "My role"),
  t("workPage", "case.overview", "Label: overview", "Overview"),
  t("workPage", "case.features", "Label: features", "Main features"),
  t("workPage", "case.gallery", "Label: gallery", "Screenshots"),
  t("workPage", "case.related", "Label: related projects", "More work"),
  t("workPage", "case.live", "Label: live site button", "Visit live website"),
  t("workPage", "case.repo", "Label: repository button", "View source code"),
  t("workPage", "case.back", "Label: back link", "All projects"),
  t("workPage", "case.cta_heading", "Case study closing heading", "Have a similar project in mind?"),
  a("workPage", "case.cta_text", "Case study closing text", "I'd be glad to hear what you are planning."),

  // footer
  a("footer", "footer.intro", "Introduction", "Full-stack web developer building custom websites, web applications and admin systems with React and Next.js."),
  t("footer", "footer.nav_title", "Navigation heading", "Navigate"),
  t("footer", "footer.contact_title", "Contact heading", "Get in touch"),
  t("footer", "footer.note", "Closing note", "Designed and built by Miftahul Haque."),
  t("footer", "footer.rights", "Rights line", "All rights reserved."),

  // work page extras
  t("workPage", "workpage.eyebrow", "Archive eyebrow", "Work"),
  t("workPage", "workpage.count_label", "Project count label", "projects"),
  t("workPage", "workpage.no_featured", "Empty featured message", "No featured projects yet."),
  t("workPage", "case.title_suffix", "Case study title suffix", "Case Study"),
  t("workPage", "case.not_found_title", "Missing project title", "Project not found"),

  // about page eyebrow
  t("aboutPage", "aboutpage.eyebrow", "Eyebrow", "About"),

  // contact page labels and form
  t("contactPage", "contactpage.eyebrow", "Eyebrow", "Contact"),
  t("contactPage", "contactpage.label_email", "Email row label", "Email"),
  t("contactPage", "contactpage.label_whatsapp", "WhatsApp row label", "WhatsApp"),
  t("contactPage", "contactpage.label_github", "GitHub row label", "GitHub"),
  t("contactPage", "contactpage.label_linkedin", "LinkedIn row label", "LinkedIn"),
  t("contactPage", "contactpage.label_location", "Location row label", "Location"),
  t("contactPage", "contactpage.field_name", "Name field label", "Name"),
  t("contactPage", "contactpage.field_email", "Email field label", "Email"),
  t("contactPage", "contactpage.field_project_type", "Project type field label", "Project type"),
  t("contactPage", "contactpage.field_budget", "Budget field label", "Budget range"),
  t("contactPage", "contactpage.field_message", "Message field label", "Message"),
  t("contactPage", "contactpage.field_optional", "Optional marker", "Optional"),
  t("contactPage", "contactpage.select_project_type", "Project type placeholder", "Select one…"),
  t("contactPage", "contactpage.select_budget", "Budget placeholder", "Prefer not to say"),
  t("contactPage", "contactpage.message_placeholder", "Message placeholder", "What are you building, who is it for, and when would you like to launch?"),
  t("contactPage", "contactpage.sending", "Sending button label", "Sending…"),
  t("contactPage", "contactpage.success_eyebrow", "Success eyebrow", "Message sent"),
  t("contactPage", "contactpage.error_name", "Name validation error", "Please enter your name."),
  t("contactPage", "contactpage.error_email", "Email validation error", "Please enter a valid email address."),
  t("contactPage", "contactpage.error_project_type", "Project type validation error", "Please choose a project type."),
  t("contactPage", "contactpage.error_message", "Message validation error", "Please share a few more details (at least 20 characters)."),
  t("contactPage", "contactpage.error_too_fast", "Too-fast error", "That was very quick. Please try sending again."),
  t("contactPage", "contactpage.error_fix_fields", "Validation summary error", "Please fix the highlighted fields."),
  t("contactPage", "contactpage.error_rate_limit", "Rate-limit error", "You've sent several messages recently. Please try again later or email me directly."),
  t("contactPage", "contactpage.error_save_failed", "Save error", "Something went wrong while saving your message. Please email me directly."),

  // shared accessibility / micro labels
  t("uiLabels", "a11y.skip", "Skip link", "Skip to content"),
  t("uiLabels", "a11y.open_menu", "Open menu label", "Open navigation menu"),
  t("uiLabels", "a11y.close_menu", "Close menu label", "Close navigation menu"),
  t("uiLabels", "a11y.primary_nav", "Primary navigation label", "Primary"),
  t("uiLabels", "a11y.mobile_nav", "Mobile navigation label", "Mobile"),
  t("uiLabels", "a11y.footer_nav", "Footer navigation label", "Footer"),
  t("uiLabels", "a11y.home_link", "Home link label", "home"),
  t("uiLabels", "a11y.technologies", "Technologies list label", "Technologies"),
  t("uiLabels", "a11y.no_image", "Missing image label", "No image"),
  t("uiLabels", "a11y.honeypot", "Spam-trap field label", "Website"),

  // 404
  t("system", "notfound.eyebrow", "404 eyebrow", "404 · Not found"),
  t("system", "notfound.heading", "404 heading", "This page doesn't exist."),
  a("system", "notfound.text", "404 description", "The link may be broken, or the page may have been unpublished."),
  t("system", "notfound.home", "Home button label", "Back home"),
  t("system", "notfound.work", "Work button label", "See my work"),
];

export const CONTENT_DEFAULTS: Record<string, string> = Object.fromEntries(
  CONTENT_FIELDS.map((f) => [f.key, f.default]),
);

export const fieldsByGroup = (groups: string[]) =>
  groups.map((g) => ({ id: g, ...CONTENT_GROUPS[g], fields: CONTENT_FIELDS.filter((f) => f.group === g) }));

/* Keys managed from dedicated editors rather than the plain text forms. */
export const CV_URL_KEY = "cv.url";
export const CV_VISIBLE_KEY = "cv.visible";
export const CV_LABEL_KEY = "cv.label";
export const LOGO_URL_KEY = "site.logo_url";
export const FAVICON_URL_KEY = "site.favicon_url";
