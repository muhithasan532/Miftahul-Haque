export const SEED_NAV = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const SEED_SECTIONS = [
  { key: "work", eyebrow: "Selected work", title: "Projects I've designed and built.", description: "Five projects that show how I work — from a live institutional website with its own admin system to personal concepts that explore e-commerce, agency and fitness websites." },
  { key: "services", eyebrow: "What I build", title: "Custom development, end to end.", description: "My focus is building complete products: the interface people see, and the system that keeps it running." },
  { key: "tech", eyebrow: "Technologies & tools", title: "The tools I work with.", description: "Grouped by what they are used for. I pick technologies based on the project, not the other way around." },
  { key: "process", eyebrow: "My working approach", title: "A clear process, from idea to launch.", description: "Every project is different, but the steps are consistent." },
  { key: "about", eyebrow: "About", title: "Developer first, with an eye for design.", description: "" },
  { key: "contact", eyebrow: "Contact", title: "Have an idea worth building?", description: "Whether you need a website, a custom web application, or help bringing a digital product to life, let's talk about it." },
];

export const SEED_SERVICES = [
  { title: "Custom Website Development", description: "Business websites, institutional websites, professional websites, and custom-designed digital experiences.", items: ["Responsive design", "Bilingual content support", "SEO-ready structure"] },
  { title: "Web Applications & Admin Systems", description: "Data-driven applications, dashboards, authentication, content management, and custom business workflows.", items: ["Admin panels", "Authentication", "Content management"] },
  { title: "E-commerce Development", description: "Custom storefronts, product experiences, online catalogues, and WooCommerce-based solutions.", items: ["Custom storefronts", "Product catalogues", "WooCommerce"] },
  { title: "Backend, Database & Deployment", description: "Database integration, authentication, APIs, storage, application configuration, hosting, and production deployment.", items: ["PostgreSQL", "APIs", "Hosting & domains"] },
];

export const SEED_SKILLS = [
  { name: "Frontend", skills: ["React", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS"] },
  { name: "Backend & Data", skills: ["Supabase", "PostgreSQL", "Database integration", "Authentication", "API integration"] },
  { name: "CMS & E-commerce", skills: ["WordPress", "WooCommerce"] },
  { name: "Deployment & Tools", skills: ["Git", "GitHub", "Vercel", "Netlify", "Domain and hosting configuration", "Environment configuration"] },
];

export const SEED_PROCESS = [
  { title: "Understand", description: "Understand the goal, audience, requirements, and the real problem." },
  { title: "Plan", description: "Choose the architecture, features, data model, and appropriate technologies." },
  { title: "Design", description: "Create a clear, responsive, and polished user experience." },
  { title: "Build", description: "Implement the frontend, backend, database integration, and core functionality." },
  { title: "Test & Deploy", description: "Test the system, resolve issues, configure hosting, and launch." },
  { title: "Improve", description: "Support future changes, maintenance, and improvements." },
];

export const SEED_SEO = [
  { page: "home", title: "Miftahul Haque — Full-Stack Web Developer (React & Next.js)", description: "Miftahul Haque is a full-stack web developer in Bangladesh building custom websites, web applications, e-commerce experiences and admin systems with React and Next.js.", ogTitle: "Miftahul Haque — Full-Stack Web Developer", ogDescription: "Custom websites, web applications and admin systems built with React and Next.js.", ogImage: "/projects/jusfb-1.webp" },
  { page: "work", title: "Work — Projects by Miftahul Haque", description: "Case studies of institutional websites, e-commerce concepts and business websites built by Miftahul Haque.", ogTitle: "Work — Miftahul Haque", ogDescription: "Case studies of websites and web applications.", ogImage: "/projects/jusfb-1.webp" },
  { page: "about", title: "About — Miftahul Haque", description: "How Miftahul Haque works: a full-stack developer focused on React and Next.js, custom admin systems and complete product delivery.", ogTitle: "About Miftahul Haque", ogDescription: "A full-stack developer who cares about design and delivery.", ogImage: "" },
  { page: "contact", title: "Contact — Miftahul Haque", description: "Send a project inquiry to Miftahul Haque, or reach out by email or WhatsApp.", ogTitle: "Contact Miftahul Haque", ogDescription: "Start a conversation about your project.", ogImage: "" },
];

type SeedSection = { kind: "text" | "list" | "image"; heading: string; body?: string; items?: string[]; imageUrl?: string; imageAlt?: string };

export type SeedProject = {
  slug: string; title: string; shortName: string; category: string; status: string;
  summary: string; intro: string; role: string; overview: string; tags: string[];
  liveUrl: string; featured: boolean; images: number; imageAltBase: string;
  features: { title: string; description: string }[];
  sections: SeedSection[];
};

export const SEED_PROJECTS: SeedProject[] = [
  {
    slug: "jusfb-institutional-website",
    title: "Jamiyatul Ustaz Shahidullah Fazlul Bari — Official Website",
    shortName: "JUSFB",
    category: "Institutional Website",
    status: "Live Project",
    summary: "The official website of a Dhaka-based Islamic institution: courses, admissions, notices, results, publications and a digital magazine, all managed through a custom admin system.",
    intro: "A real, live institutional website that gives the institution an organised digital presence and lets its team publish updates without touching code.",
    role: "Designed and developed the public website and its admin system, and handled database setup and deployment.",
    overview: "Jamiyatul Ustaz Shahidullah Fazlul Bari is an institution for higher Arabic language and Islamic research in Dhaka. The website introduces the institution, explains its academic programmes, and gives students and guardians one reliable place to find admission details, notices and examination results.\n\nBehind the public pages sits an admin system, so routine updates — a new notice, a result, a publication — are made through forms instead of code changes.",
    tags: ["Next.js", "PostgreSQL", "Prisma", "Admin CMS"],
    liveUrl: "https://www.jusfb.com/",
    featured: true,
    images: 4,
    imageAltBase: "JUSFB official website",
    features: [
      { title: "Institutional introduction", description: "A clear overview of the institution, its history and its educational approach." },
      { title: "Departments and courses", description: "Academic activities, departments and course information." },
      { title: "Admission information", description: "Admission details presented in one place for prospective students and guardians." },
      { title: "Notice board and results", description: "Published notices and examination results, updated through the admin system." },
      { title: "Publications and digital magazine", description: "A browsable collection of publications and a digital magazine." },
      { title: "Gallery, FAQ and contact", description: "Photo gallery, frequently asked questions, and contact and location information." },
    ],
    sections: [
      { kind: "list", heading: "Goals and requirements", items: ["Give the institution a trustworthy, organised online presence.", "Make admissions, notices and results easy to find on a phone.", "Let non-technical staff update content themselves.", "Support Bangla-first content and typography."] },
      { kind: "text", heading: "Design and user experience", body: "The design keeps a calm green palette and generous reading space, which suits the institution's tone. Navigation puts the information visitors look for most — admission, notices, results — within one or two taps, and long Bangla text is set for comfortable reading on small screens." },
      { kind: "text", heading: "Technical implementation", body: "The site is built with Next.js and React. Content pages, notices, publications and the magazine are rendered from a PostgreSQL database accessed through Prisma, so new content appears on the site as soon as it is published from the admin system." },
      { kind: "text", heading: "Database and backend", body: "PostgreSQL stores the institution's content in structured tables, and the admin system provides authenticated create, edit and delete workflows for each content type. The project was handed over with the admin system in place so the institution can manage it independently." },
      { kind: "list", heading: "Development decisions", items: ["A database-driven approach instead of hard-coded pages, so content changes never need a deployment.", "A custom admin system limited to what the institution actually edits, rather than a general-purpose CMS.", "Bangla-first interface with attention to font rendering and line height."] },
    ],
  },
  {
    slug: "vestra-fashion-ecommerce",
    title: "VESTRA — Fashion E-commerce Experience",
    shortName: "VESTRA",
    category: "E-commerce Design & Development",
    status: "Concept Project",
    summary: "A fashion e-commerce concept with an editorial landing page, category browsing, new arrivals, product cards and promotional pricing.",
    intro: "A personal concept store built to explore how editorial presentation and shopping features can live in one interface.",
    role: "Concept, design and development.",
    overview: "VESTRA is a fashion brand concept that I designed and built end to end as an e-commerce demonstration. It is not a real operating store. The goal was to explore a storefront that feels like a fashion editorial first and a catalogue second, while keeping the shopping basics — categories, product cards, prices and promotions — clear.",
    tags: ["Next.js", "React", "Vercel", "Bilingual EN / BN"],
    liveUrl: "https://vestra-sooty.vercel.app/en",
    featured: true,
    images: 3,
    imageAltBase: "VESTRA fashion e-commerce concept",
    features: [
      { title: "Editorial hero", description: "A hanging-garment display where visitors hover a piece to explore it." },
      { title: "New arrivals", description: "Product cards with category, colour options, quick add and a new badge." },
      { title: "Pricing and promotions", description: "Sale prices, discount labels and a free-delivery announcement bar." },
      { title: "Collections and browsing", description: "Category-led navigation covering shop, collections, lookbook and journal." },
      { title: "English and Bangla", description: "Language switch on the storefront." },
    ],
    sections: [
      { kind: "text", heading: "Design and user experience", body: "A quiet neutral base lets the garments carry the page, with a single loud accent in the scrolling announcement strip. Product cards stay minimal: image, name, category, price and an obvious quick-add action." },
      { kind: "text", heading: "Technical implementation", body: "Built with Next.js and React and deployed on Vercel, with route-based language handling for English and Bangla." },
      { kind: "list", heading: "What this project demonstrates", items: ["Shopping-oriented interface design", "Product card and promotion patterns", "A bilingual storefront structure", "A concept brand developed from layout to deployment"] },
    ],
  },
  {
    slug: "solvion-agency-website",
    title: "SOLVION — Digital Solutions Agency Website",
    shortName: "SOLVION",
    category: "Business Website",
    status: "Concept Project",
    summary: "A premium agency website concept with service sections, business-focused messaging, project showcase and clear calls to action.",
    intro: "A professional business website concept that shows how I approach agency-style presentation and structure.",
    role: "Concept, design and development.",
    overview: "SOLVION is a fictional digital solutions agency created as a business website concept. It is a separate concept from my personal portfolio and does not represent a real company. The brief I set myself: present a service business with clarity, using a restrained layout, direct copy and a navigation that leads visitors toward a conversation.",
    tags: ["Next.js", "React", "Vercel", "Bilingual EN / BN"],
    liveUrl: "https://solvion-nine.vercel.app/en",
    featured: true,
    images: 4,
    imageAltBase: "SOLVION agency website concept",
    features: [
      { title: "Confident hero", description: "Large typographic headline with two clear calls to action." },
      { title: "Service sections", description: "Services grouped by design and build, automation and growth, and support." },
      { title: "Project showcase", description: "A section presenting selected work." },
      { title: "Business messaging", description: "A problem-first approach explained in plain language." },
      { title: "Light and dark theme, EN / BN", description: "Theme toggle and language switch built into the navigation." },
    ],
    sections: [
      { kind: "text", heading: "Design and user experience", body: "The page relies on typography, whitespace and a monochrome palette rather than decoration. Services are numbered and grouped so a visitor can scan the offering in seconds." },
      { kind: "text", heading: "Technical implementation", body: "Built with Next.js and React and deployed on Vercel, with English and Bangla routes and a theme toggle." },
    ],
  },
  {
    slug: "rgh-school-website",
    title: "School Website — Institutional Web Experience",
    shortName: "RGH School",
    category: "Education Website",
    status: "Demo Project",
    summary: "A bilingual school website demo with school information, academic activities, a notice board, results and student-related sections.",
    intro: "A demonstration website for a school, showing how institutional information can be organised clearly for students and guardians.",
    role: "Design and development of the demo website.",
    overview: "This is a demo website built around Robertsonganj Girls High School & College in Rangpur. It is a demonstration of an institutional web experience; it is not claimed to be the school's official, commissioned website. It brings together the information a school website usually needs — about the school, academic activities, notices, results and students — in a clear, mobile-friendly layout.",
    tags: ["React", "Netlify", "Bilingual BN / EN"],
    liveUrl: "https://rghscr.netlify.app/",
    featured: true,
    images: 3,
    imageAltBase: "School website demo",
    features: [
      { title: "School information", description: "An about section introducing the school's background and values." },
      { title: "Academic activities", description: "A dedicated area for academic programmes." },
      { title: "Notice board", description: "A scrolling notice ticker and a notices section." },
      { title: "Results", description: "A results area for students and guardians." },
      { title: "Student information", description: "A student-focused section." },
      { title: "Bangla and English", description: "Bangla-first interface with an English switch." },
    ],
    sections: [
      { kind: "text", heading: "Design and user experience", body: "A bold blue hero introduces the school, with a scrolling notice strip placed directly beneath so the most time-sensitive information is always visible. Navigation mirrors how guardians look for information: about, academics, notices, results, students." },
      { kind: "text", heading: "Technical implementation", body: "A single-page React application deployed on Netlify." },
    ],
  },
  {
    slug: "dilraaj-gym-website",
    title: "DilRaaj — Fitness & Gym Website",
    shortName: "DilRaaj",
    category: "Fitness Website",
    status: "Concept Project",
    summary: "A bold, conversion-focused gym website concept with training programmes, membership plans, a transformation section and FAQ.",
    intro: "A fitness website concept with strong branding and a clear path from first visit to joining.",
    role: "Concept, design and development.",
    overview: "DilRaaj Gym & Fitness Centre is a gym website concept set in Rangpur. It is a concept project, not an operating business site. I used it to practise fitness branding and conversion-focused structure: a dramatic hero, a clear philosophy, programme listings, membership information and answers to common questions.",
    tags: ["Next.js", "React", "Vercel", "Bilingual EN / BN"],
    liveUrl: "https://dilraaj-gym-one.vercel.app/",
    featured: true,
    images: 4,
    imageAltBase: "DilRaaj gym website concept",
    features: [
      { title: "Fitness-focused branding", description: "Condensed type, a black and red palette and a gym-floor hero image." },
      { title: "Training programmes", description: "Strength training, muscle building, weight management and personal training." },
      { title: "Membership", description: "A dedicated membership section and prominent join actions." },
      { title: "Transformation and FAQ", description: "Sections that build confidence and answer common questions." },
      { title: "Floating WhatsApp contact", description: "A persistent contact shortcut for quick enquiries." },
    ],
    sections: [
      { kind: "text", heading: "Design and user experience", body: "The hero and typography set the tone immediately; below it, the layout becomes more structured so visitors can compare programmes and memberships. Every section ends with a clear action." },
      { kind: "text", heading: "Technical implementation", body: "Built with Next.js and React, deployed on Vercel, with English and Bangla language support." },
      { kind: "text", heading: "Why this gym project is featured", body: "I also built a second gym concept, FORMA. DilRaaj is the one featured here because it is the more complete conversion-focused website: it includes membership, transformation and FAQ sections and a local context. FORMA is available in the project archive." },
    ],
  },
  {
    slug: "forma-gym-website",
    title: "FORMA — Boutique Training Studio Website",
    shortName: "FORMA",
    category: "Fitness Website",
    status: "Concept Project",
    summary: "A calm, premium website concept for a small-group training studio, with programmes, coaches, schedule and membership.",
    intro: "A second gym concept with a quieter, boutique tone, kept in the archive next to the featured DilRaaj project.",
    role: "Concept, design and development.",
    overview: "FORMA is a concept for a boutique training studio in Gulshan, Dhaka. It is not a real business. It explores a serif-led, photography-driven look with small-group coaching messaging, programme descriptions, coach profiles and a free-session call to action.",
    tags: ["React", "Netlify"],
    liveUrl: "https://mygymss.netlify.app/",
    featured: false,
    images: 4,
    imageAltBase: "FORMA training studio website concept",
    features: [
      { title: "Programmes", description: "Strength, conditioning and mobility sessions with durations." },
      { title: "Coach profiles", description: "A team section introducing the coaches." },
      { title: "Schedule and membership", description: "Dedicated sections for schedule and membership." },
      { title: "Book a free session", description: "A repeated booking call to action." },
    ],
    sections: [
      { kind: "text", heading: "Design and user experience", body: "Serif display type over warm photography gives the studio a calm, premium feel, in deliberate contrast with the louder DilRaaj concept." },
      { kind: "text", heading: "Technical implementation", body: "A React application deployed on Netlify." },
    ],
  },
];
