export interface DesignPalette {
  darkBg: string;
  deepNavy: string;
  charcoal: string;
  lightBg: string;
  softBg: string;
  borderLight: string;
  borderDark: string;
  textDark: string;
  textMuted: string;
  textLight: string;
  accentPrimary: string;
  accentSecondary: string;
}

export interface GlobalDesignConfig {
  brandName: string;
  brandTagline: string;
  brandMessage: string;
  headingFont: string;
  bodyFont: string;
  palette: DesignPalette;
  spacingPreset: "compact" | "balanced" | "spacious";
  radiusPreset: "sharp" | "refined" | "rounded";
  animationsEnabled: boolean;
  reducedMotionRespect: boolean;
  defaultThemeMode: "hybrid" | "dark" | "light";
}

export interface NavItemConfig {
  _id?: string;
  label: string;
  href: string;
  location: "header" | "cta" | "mobile";
  kind: "link" | "dropdown" | "cta" | "external";
  openInNewTab: boolean;
  visible: boolean;
  hideWhenEmptyBlog?: boolean;
  badge?: string;
  order: number;
}

export interface ProductRecord {
  _id?: string;
  slug: string;
  name: string;
  shortValueProp: string;
  fullDescription: string;
  category: string;
  logoUrl?: string;
  coverImage?: string;
  screenshots: string[];
  features: string[];
  benefits: string[];
  tags: string[];
  techHighlights: string[];
  demoUrl?: string;
  demoVerified: boolean;
  externalUrl?: string;
  ctaLabel?: string;
  secondaryCtaLabel?: string;
  secondaryCtaUrl?: string;
  videoAssetId?: string;
  model3dAssetId?: string;
  featured: boolean;
  status: "draft" | "published" | "archived";
  seoTitle?: string;
  seoDescription?: string;
  order: number;
}

export interface ProgramRecord {
  _id?: string;
  slug: string;
  name: string;
  subtitle?: string;
  description: string;
  duration: string;
  audience?: string;
  mode?: string;
  skills: string[];
  eligibility?: string;
  outcomes: string[];
  coverImage?: string;
  gallery: string[];
  registrationUrl?: string;
  ctaLabel?: string;
  pricingNote?: string;
  externalRoute?: string;
  videoAssetId?: string;
  model3dAssetId?: string;
  featured: boolean;
  status: "draft" | "published" | "archived";
  order: number;
}

export interface CollegeInitiativeRecord {
  _id?: string;
  slug: string;
  title: string;
  programCategory:
    | "session"
    | "workshop"
    | "youth_connect"
    | "codebharat"
    | "hackathon"
    | "collaboration";
  subtitle?: string;
  description: string;
  highlights: string[];
  institutionName?: string;
  eventDate?: string;
  location?: string;
  coverImage?: string;
  gallery: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  featured: boolean;
  status: "draft" | "published" | "archived";
  order: number;
}

export interface CommunityItemRecord {
  _id?: string;
  title: string;
  category:
    | "whatsapp"
    | "instagram"
    | "vijayapura_event"
    | "student_activity"
    | "upcoming_event"
    | "featured_video";
  subtitle?: string;
  description: string;
  location?: string;
  eventDate?: string;
  imageUrl?: string;
  videoAssetId?: string;
  externalUrl?: string;
  ctaLabel?: string;
  featured: boolean;
  status: "draft" | "published" | "archived";
  order: number;
}

export interface SectionButtonConfig {
  label: string;
  href: string;
  variant: "primary" | "secondary" | "outline" | "ghost";
  openInNewTab?: boolean;
}

export interface SectionStyleConfig {
  themePreset: "dark" | "navy" | "light" | "soft";
  alignment: "left" | "center";
  spacingY: "compact" | "normal" | "spacious";
  layoutVariant: "split" | "grid" | "editorial" | "banner";
  accentColor?: string;
}

export interface PageSectionRecord {
  _id?: string;
  pageSlug: string;
  sectionKey: string;
  sectionType: string;
  title: string;
  subtitle?: string;
  eyebrow?: string;
  body?: string;
  itemsJson?: string;
  buttonsJson?: string;
  mediaRefsJson?: string;
  styleConfigJson?: string;
  visible: boolean;
  isDraft: boolean;
  order: number;
}

export const DEFAULT_DESIGN_CONFIG: GlobalDesignConfig = {
  brandName: "Aibility",
  brandTagline: "AI Education, In-House Products & Innovation",
  brandMessage: "Believe. Build. Belong.",
  headingFont: "Manrope",
  bodyFont: "Inter",
  palette: {
    darkBg: "#101828",
    deepNavy: "#17243A",
    charcoal: "#202B40",
    lightBg: "#FFFFFF",
    softBg: "#F5F7FA",
    borderLight: "#E4E8F0",
    borderDark: "#28354D",
    textDark: "#101828",
    textMuted: "#667085",
    textLight: "#F8FAFC",
    accentPrimary: "#C99A2E",
    accentSecondary: "#3B6BFF",
  },
  spacingPreset: "balanced",
  radiusPreset: "refined",
  animationsEnabled: true,
  reducedMotionRespect: true,
  defaultThemeMode: "hybrid",
};

export const DEFAULT_NAVIGATION_ITEMS: NavItemConfig[] = [
  { label: "Products", href: "/products", location: "header", kind: "link", openInNewTab: false, visible: true, order: 1 },
  { label: "Programs", href: "/programs", location: "header", kind: "link", openInNewTab: false, visible: true, order: 2 },
  { label: "For Colleges", href: "/for-colleges", location: "header", kind: "link", openInNewTab: false, visible: true, order: 3 },
  { label: "Community", href: "/community", location: "header", kind: "link", openInNewTab: false, visible: true, order: 4 },
  { label: "Highlights", href: "/highlights", location: "header", kind: "link", openInNewTab: false, visible: true, order: 5 },
  { label: "About", href: "/about", location: "header", kind: "link", openInNewTab: false, visible: true, order: 6 },
  { label: "Contact", href: "/contact", location: "header", kind: "link", openInNewTab: false, visible: true, order: 7 },
  { label: "Blog", href: "/blog", location: "header", kind: "link", openInNewTab: false, visible: true, hideWhenEmptyBlog: true, order: 8 },
  { label: "Join on WhatsApp", href: "https://chat.whatsapp.com/CKRdTixOMqpJTJQRgRsq9m", location: "cta", kind: "cta", openInNewTab: true, visible: true, order: 9 },
];

export const DEFAULT_FOOTER_CONFIG = {
  tagline: "Believe. Build. Belong.",
  description:
    "Aibility is an AI-focused innovation organisation across Vijayapura and Pune, advancing practical AI education, in-house AI products, campus collaborations, and a builder-first student community.",
  registrationLabel: "Udyam / MSME Registration",
  registrationNumber: "",
  columnsJson: JSON.stringify([
    {
      title: "Explore",
      links: [
        { label: "Products", href: "/products" },
        { label: "Programs", href: "/programs" },
        { label: "Hackathon Cohort", href: "/hackathon-cohort" },
        { label: "For Colleges", href: "/for-colleges" },
      ],
    },
    {
      title: "Organisation",
      links: [
        { label: "Aibility Highlights", href: "/highlights" },
        { label: "Community", href: "/community" },
        { label: "About Aibility", href: "/about" },
        { label: "Contact Us", href: "/contact" },
      ],
    },
  ]),
  legalLinksJson: JSON.stringify([
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Cookie Policy", href: "/cookies" },
  ]),
  socialLinksJson: JSON.stringify([
    { label: "Instagram (@aibility.ai)", href: "https://instagram.com/aibility.ai" },
    { label: "Email Support", href: "mailto:support@aibility.co.in" },
  ]),
  whatsappLabel: "Join on WhatsApp",
  whatsappUrl: "https://chat.whatsapp.com/CKRdTixOMqpJTJQRgRsq9m",
  copyrightText: "© 2026 Aibility. All rights reserved.",
  showLegalModals: true,
};

export const DEFAULT_PRODUCTS: ProductRecord[] = [
  {
    slug: "ascend",
    name: "Ascend",
    shortValueProp: "Structured learning progression and skill-building companion built for practical mastery.",
    fullDescription:
      "Ascend is an in-house Aibility product designed to help learners move cleanly from foundational understanding to applied execution, tracking structured milestones across technical projects and guided practice.",
    category: "Learning & Skill Platform",
    screenshots: [],
    features: [
      "Guided progression workflows for technical learners",
      "Structured milestones and practical checkpoints",
      "Clean, distraction-light workspace focused on building",
    ],
    benefits: [
      "Helps students bridge theory and hands-on output",
      "Built directly from Aibility cohort and campus feedback",
    ],
    tags: ["In-House Product", "EdTech", "Skill Progression"],
    techHighlights: ["Modern Web Stack", "Cloud Backend", "Adaptive Workflows"],
    demoUrl: "",
    demoVerified: false,
    ctaLabel: "Request Product Walkthrough",
    secondaryCtaLabel: "Contact Team",
    secondaryCtaUrl: "/contact?topic=Ascend",
    featured: true,
    status: "published",
    order: 1,
  },
  {
    slug: "gurushakti",
    name: "GuruShakti",
    shortValueProp: "Teaching and mentor-enablement assistant built to support educators and classrooms.",
    fullDescription:
      "GuruShakti supports educators, mentors, and training facilitators in preparing structured sessions, organizing instructional workflows, and spending more energy mentoring students directly.",
    category: "Educator Enablement",
    screenshots: [],
    features: [
      "Session planning and structured teaching aids",
      "Facilitator workflow organization",
      "Designed around Indian college and workshop contexts",
    ],
    benefits: [
      "Reduces preparation friction for instructors and faculty",
      "Supports interactive, project-based classroom delivery",
    ],
    tags: ["In-House Product", "Education", "Workflow Assistant"],
    techHighlights: ["AI Assistance", "Modular Workspace", "Cloud Sync"],
    demoUrl: "",
    demoVerified: false,
    ctaLabel: "Request Institutional Demo",
    secondaryCtaLabel: "For Colleges",
    secondaryCtaUrl: "/for-colleges",
    featured: true,
    status: "published",
    order: 2,
  },
  {
    slug: "clinicdoot",
    name: "ClinicDoot",
    shortValueProp: "Operational coordination and patient-desk communication software built for clinics.",
    fullDescription:
      "ClinicDoot focuses on streamlining day-to-day front-desk coordination, appointment handling, and structured patient communication workflows for healthcare clinics.",
    category: "Healthcare Operations",
    screenshots: [],
    features: [
      "Structured appointment and inquiry coordination",
      "Automated follow-up & front-desk messaging workflows",
      "Designed for reliable day-to-day clinic operations",
    ],
    benefits: [
      "Reduces repetitive front-desk scheduling bottlenecks",
      "Keeps patient communication clear and timely",
    ],
    tags: ["In-House Product", "HealthTech", "Operations"],
    techHighlights: ["Workflow Automation", "Real-Time Coordination", "Audit-Ready Logs"],
    demoUrl: "",
    demoVerified: false,
    ctaLabel: "Enquire About ClinicDoot",
    secondaryCtaLabel: "Contact Team",
    secondaryCtaUrl: "/contact?topic=ClinicDoot",
    featured: true,
    status: "published",
    order: 3,
  },
  {
    slug: "tapbill",
    name: "TapBill",
    shortValueProp: "Fast, uncluttered billing and receipt generation crafted for everyday businesses.",
    fullDescription:
      "TapBill simplifies invoicing and quick bill generation for retail and service operators, reducing friction at the counter with clean, practical software.",
    category: "Commerce & Billing",
    screenshots: [],
    features: [
      "Rapid itemised billing and invoice preparation",
      "Clean transaction records and summary visibility",
      "Built for speed on mobile and desktop screens",
    ],
    benefits: [
      "Cuts billing time without bloated accounting complexity",
      "Practical interface ready for daily business use",
    ],
    tags: ["In-House Product", "Billing", "SMB Software"],
    techHighlights: ["Lightweight Web UI", "Fast Checkout Flows", "Structured Records"],
    demoUrl: "",
    demoVerified: false,
    ctaLabel: "Enquire About TapBill",
    secondaryCtaLabel: "Contact Team",
    secondaryCtaUrl: "/contact?topic=TapBill",
    featured: true,
    status: "published",
    order: 4,
  },
  {
    slug: "ai-calling-agent",
    name: "AI Calling Agent",
    shortValueProp: "Conversational voice workflows designed to handle routine inbound and outbound coordination.",
    fullDescription:
      "Aibility's AI Calling Agent helps organisations automate structured voice inquiries, appointment confirmations, and callback routing while handing complex cases cleanly to human teams.",
    category: "Voice & Conversational AI",
    screenshots: [],
    features: [
      "Structured voice scripts and dynamic call routing",
      "Summary logging for human team follow-up",
      "Customisable tone and business context rules",
    ],
    benefits: [
      "Ensures zero missed initial enquiries after hours",
      "Frees staff from repetitive confirmation calls",
    ],
    tags: ["Voice AI", "Automation", "Customer Ops"],
    techHighlights: ["Low-Latency Audio", "Tool-Use Routing", "Structured Call Summaries"],
    demoUrl: "",
    demoVerified: false,
    ctaLabel: "Book a Voice Workflow Call",
    secondaryCtaLabel: "Contact Team",
    secondaryCtaUrl: "/contact?topic=AI+Calling+Agent",
    featured: true,
    status: "published",
    order: 5,
  },
  {
    slug: "ai-automations",
    name: "AI Automations",
    shortValueProp: "Tailored internal automations connecting forms, messaging, spreadsheets, and APIs.",
    fullDescription:
      "Beyond standalone apps, Aibility engineers practical AI automations for growing teams—eliminating manual copy-paste tasks across lead routing, reporting, document triage, and internal alerts.",
    category: "Workflow Automation",
    screenshots: [],
    features: [
      "Reliable API and webhook orchestration",
      "AI-assisted classification, summarisation, and routing",
      "Clear human-in-the-loop checkpoints and logs",
    ],
    benefits: [
      "Replaces brittle manual spreadsheets with dependable pipelines",
      "Scoped specifically to real operational bottlenecks",
    ],
    tags: ["Automation", "Integrations", "Operations"],
    techHighlights: ["Event Pipelines", "LLM Structured Output", "Resilient Error Handling"],
    demoUrl: "",
    demoVerified: false,
    ctaLabel: "Discuss an Automation",
    secondaryCtaLabel: "Contact Team",
    secondaryCtaUrl: "/contact?topic=AI+Automations",
    featured: true,
    status: "published",
    order: 6,
  },
];

export const DEFAULT_PROGRAMS: ProgramRecord[] = [
  {
    slug: "hands-on-ai-training",
    name: "35–45 Day Hands-on AI Training",
    subtitle: "Intensive Applied Builder Program",
    description:
      "An immersive 35–45 day practical training cohort focused on moving participants from conceptual fundamentals to building, testing, and demonstrating real software and AI-enabled systems.",
    duration: "35–45 Days",
    audience: "Students & Early-Career Builders",
    mode: "Hands-on Practical Cohort",
    skills: [
      "Problem Framing & System Thinking",
      "Modern Web & API Engineering",
      "Applied AI Workflows & Tool Integration",
      "Rapid Prototyping & Debugging",
      "Demo Preparation & Technical Presentation",
    ],
    eligibility: "Open to motivated learners ready to build projects consistently (details confirmed on inquiry).",
    outcomes: [
      "Build practical projects rather than passive slide decks",
      "Develop structured workflows for using modern AI tools responsibly",
      "Present a completed working prototype with clear documentation",
    ],
    gallery: [],
    ctaLabel: "Enquire for Next Batch",
    pricingNote: "Schedule and batch details shared upon official registration.",
    featured: true,
    status: "published",
    order: 1,
  },
  {
    slug: "hackathon-cohort",
    name: "Hackathon Cohort",
    subtitle: "From First Problem Statement to Final Pitch",
    description:
      "Aibility's complete hackathon preparation journey covering problem discovery, focused ideation, prototyping, refinement, live demoing, and handling judge Q&A with confidence.",
    duration: "Structured Cohort Journey",
    audience: "College Builders & Competition Teams",
    mode: "Interactive Guided Program",
    skills: [
      "Problem Statement Decoding",
      "Feasibility & Concept Selection",
      "Full-Stack MVP Prototyping",
      "Live Demo & Backup Strategy",
      "Pitch Storytelling & Judge Defence",
    ],
    eligibility: "Open to individuals and campus teams preparing for hackathons.",
    outcomes: [
      "Structured repeatable framework for competitive hackathons",
      "Hands-on prototype readiness and presentation confidence",
    ],
    gallery: [],
    externalRoute: "/hackathon-cohort",
    ctaLabel: "Explore Hackathon Journey",
    featured: true,
    status: "published",
    order: 2,
  },
  {
    slug: "cybersecurity-training",
    name: "Cybersecurity Training",
    subtitle: "Practical Security Foundations & Defensive Thinking",
    description:
      "Practical training introducing core cybersecurity concepts, common application vulnerabilities, safe engineering habits, and defensive security awareness for students and builders.",
    duration: "Workshop / Module Track",
    audience: "Engineering Students & Developers",
    mode: "Guided Lab & Applied Sessions",
    skills: [
      "Web & Application Threat Basics",
      "Authentication & Access Control Hygiene",
      "Secure Coding & Dependency Practices",
      "Incident Triage & Defensive Mindset",
    ],
    eligibility: "Open to college learners and aspiring software builders.",
    outcomes: [
      "Stronger security posture across student and production projects",
      "Practical familiarity with identifying common misconfigurations",
    ],
    gallery: [],
    ctaLabel: "Enquire About Cybersecurity Track",
    featured: true,
    status: "published",
    order: 3,
  },
  {
    slug: "orbit-aerospace-program",
    name: "ORBIT — Aerospace Program",
    subtitle: "Interdisciplinary Exploration & Emerging Tech Initiative",
    description:
      "ORBIT is Aibility's specialized aerospace-oriented innovation and learning initiative designed to spark multidisciplinary curiosity, systems thinking, and technical problem solving among students.",
    duration: "Program Initiative",
    audience: "Students & Campus Innovators",
    mode: "Cohort / Institutional Initiative",
    skills: [
      "Systems Thinking & Engineering Constraints",
      "Interdisciplinary Design Problems",
      "Applied Simulation & Data Reasoning",
      "Collaborative Innovation Exercises",
    ],
    eligibility: "Conducted with student groups and partner campuses.",
    outcomes: [
      "Hands-on exposure to aerospace and systems engineering challenges",
      "Structured collaborative problem-solving experience",
    ],
    gallery: [],
    ctaLabel: "Request ORBIT Details",
    featured: true,
    status: "published",
    order: 4,
  },
  {
    slug: "short-practical-workshops",
    name: "Short Practical Workshops",
    subtitle: "Focused 1-Day to Multi-Session Applied Workshops",
    description:
      "Compact, high-energy workshops tailored for colleges and student chapters to introduce practical AI workflows, rapid prototyping, and modern builder mindsets without fluff.",
    duration: "Short-Format Intensive",
    audience: "College Departments & Student Chapters",
    mode: "On-Campus / Hybrid Live Workshop",
    skills: [
      "Applied AI Productivity & Research",
      "Rapid Idea-to-Prototype Sprints",
      "Modern Developer Workflows",
    ],
    eligibility: "Available for institutions, student clubs, and community gatherings.",
    outcomes: [
      "Immediate hands-on clarity participants can apply the same week",
    ],
    gallery: [],
    ctaLabel: "Host a Workshop",
    featured: false,
    status: "published",
    order: 5,
  },
];

export const DEFAULT_COLLEGE_PROGRAMS: CollegeInitiativeRecord[] = [
  {
    slug: "youth-connect-program",
    title: "Youth Connect Program",
    programCategory: "youth_connect",
    subtitle: "Bridging Campus Talent with Real-World Building",
    description:
      "Youth Connect brings interactive innovation dialogues, practical tech orientations, and builder community pathways directly to college students across Vijayapura, Pune, and neighbouring regions.",
    highlights: [
      "Interactive student dialogues focused on believe, build, and belong",
      "Practical orientation on building real products beyond rote coursework",
      "Ongoing pathway into student workshops and community projects",
    ],
    location: "Campuses & Regional Hubs",
    gallery: [],
    ctaLabel: "Bring Youth Connect to Campus",
    ctaUrl: "/contact?type=College",
    featured: true,
    status: "published",
    order: 1,
  },
  {
    slug: "institutional-training-collaborations",
    title: "Institutional AI & Tech Collaborations",
    programCategory: "collaboration",
    subtitle: "Structured Departmental & Campus Partnerships",
    description:
      "Multi-session departmental collaborations tailored for engineering institutions seeking hands-on student project mentoring and practical emerging-tech exposure.",
    highlights: [
      "Tailored to faculty objectives and student skill levels",
      "Hands-on project mentoring alongside coursework",
      "Connects active builders into Aibility student cohorts",
    ],
    gallery: [],
    ctaLabel: "Discuss Institutional Partnership",
    ctaUrl: "/contact?type=College",
    featured: true,
    status: "published",
    order: 2,
  },
  {
    slug: "campus-ai-sessions-workshops",
    title: "College AI Sessions & Practical Workshops",
    programCategory: "workshop",
    subtitle: "Departmental Seminars, Bootcamps & Labs",
    description:
      "Structured campus sessions co-designed with faculty and student coordinators covering practical AI tools, software engineering practices, cybersecurity fundamentals, and project execution.",
    highlights: [
      "Adapted cleanly to beginner or intermediate student batches",
      "Live demonstrations instead of passive slide-only lectures",
      "Clear post-session action paths for interested student builders",
    ],
    gallery: [],
    ctaLabel: "Request Campus Proposal",
    ctaUrl: "/contact?type=College",
    featured: true,
    status: "published",
    order: 3,
  },
  {
    slug: "campus-hackathons",
    title: "Institutional Hackathons & Build Sprints",
    programCategory: "hackathon",
    subtitle: "Structured Problem-to-Pitch Campus Events",
    description:
      "End-to-end hackathon facilitation, problem framing guidance, mentoring, and judging frameworks helping institutions run memorable student innovation sprints.",
    highlights: [
      "Real-world problem statement curation",
      "Mentor check-ins aligned to prototype progress",
      "Clear evaluation rubrics & demo day readiness",
    ],
    gallery: [],
    ctaLabel: "Organise a Campus Hackathon",
    ctaUrl: "/contact?type=College",
    featured: true,
    status: "published",
    order: 4,
  },
];

export const DEFAULT_COMMUNITY_ITEMS: CommunityItemRecord[] = [
  {
    title: "Aibility Student Community on WhatsApp",
    category: "whatsapp",
    subtitle: "Peer Builders, Event Updates & Shared Learning",
    description:
      "Join active learners, campus coordinators, and builders sharing project updates, hackathon announcements, and practical AI learning discussions.",
    location: "Online Community",
    ctaLabel: "Join WhatsApp Community",
    externalUrl: "https://chat.whatsapp.com/CKRdTixOMqpJTJQRgRsq9m",
    featured: true,
    status: "published",
    order: 1,
  },
  {
    title: "Follow @aibility.ai on Instagram",
    category: "instagram",
    subtitle: "Reels, Event Moments & Product Spotlights",
    description:
      "Stay connected with behind-the-scenes snapshots from workshops, campus sessions, product iterations, and community gatherings on Instagram.",
    location: "@aibility.ai",
    ctaLabel: "Open @aibility.ai",
    externalUrl: "https://instagram.com/aibility.ai",
    featured: true,
    status: "published",
    order: 2,
  },
  {
    title: "Vijayapura Builder Meetups & Campus Gatherings",
    category: "vijayapura_event",
    subtitle: "Local Innovation Community",
    description:
      "In-person meetups, workshops, and Youth Connect activities anchored in Vijayapura—bringing local students and mentors together to build side by side.",
    location: "Vijayapura, Karnataka",
    ctaLabel: "Join Next Meetup Updates",
    externalUrl: "/contact?type=Student&topic=Vijayapura+Events",
    featured: true,
    status: "published",
    order: 3,
  },
];

export const DEFAULT_LEADERSHIP = [
  {
    name: "Manjunath Hiremath",
    role: "Founder, Aibility",
    bio: "Founder at Aibility leading product direction, practical AI education initiatives, institutional outreach, and community programs across Vijayapura and Pune.",
    photoUrl: "",
    credentials: "Founder · Builder · AI Education & Product Innovation",
    linkedinUrl: "",
    email: "support@aibility.co.in",
    featured: true,
    verified: true,
    status: "published" as const,
    order: 1,
  },
];

export const DEFAULT_HOMEPAGE_SECTIONS: PageSectionRecord[] = [
  {
    pageSlug: "home",
    sectionKey: "hero",
    sectionType: "hero",
    eyebrow: "BELIEVE. BUILD. BELONG.",
    title: "Learn AI. Build Real Things. Create What's Next.",
    subtitle:
      "Aibility brings practical AI education, in-house technology products, and innovation-driven programs together to help students, institutions, and businesses turn ideas into real opportunities.",
    buttonsJson: JSON.stringify([
      { label: "Explore Our Programs", href: "/programs", variant: "primary" },
      { label: "Discover Our Products", href: "/products", variant: "secondary" },
    ]),
    styleConfigJson: JSON.stringify({
      themePreset: "dark",
      alignment: "left",
      spacingY: "spacious",
      layoutVariant: "split",
    }),
    visible: true,
    isDraft: false,
    order: 0,
  },
  {
    pageSlug: "home",
    sectionKey: "intro",
    sectionType: "editorial_intro",
    eyebrow: "OUR PHILOSOPHY",
    title: "Technology is our medium. Possibility is our mindset.",
    subtitle:
      "Every layer of Aibility is built around three commitments: Believe in practical ambition, Build real products and engineering habits, and Belong to an active builder community.",
    itemsJson: JSON.stringify([
      {
        code: "01",
        title: "Believe",
        description: "Cultivating clarity, curiosity, and confidence among students and teams ready to step beyond passive theory.",
      },
      {
        code: "02",
        title: "Build",
        description: "Shipping in-house AI products like Ascend, GuruShakti, ClinicDoot, and TapBill alongside intensive cohorts.",
      },
      {
        code: "03",
        title: "Belong",
        description: "Connecting campuses, mentors, and young builders across Vijayapura, Pune, and digital communities.",
      },
    ]),
    styleConfigJson: JSON.stringify({
      themePreset: "light",
      alignment: "left",
      spacingY: "normal",
      layoutVariant: "editorial",
    }),
    visible: true,
    isDraft: false,
    order: 1,
  },
  {
    pageSlug: "home",
    sectionKey: "pillars",
    sectionType: "four_pillars",
    eyebrow: "ECOSYSTEM ARCHITECTURE",
    title: "Four Core Pillars",
    subtitle:
      "Four connected avenues designed so learners, institutions, and businesses move smoothly from exploration to shipping real work.",
    itemsJson: JSON.stringify([
      {
        number: "01",
        title: "Products",
        description: "In-house software and AI workflows solving real educational, clinical, billing, and operational needs.",
        href: "/products",
        ctaLabel: "Discover Products",
      },
      {
        number: "02",
        title: "Programs",
        description: "35–45 day practical AI cohorts, Hackathon Cohort, Cybersecurity Training, ORBIT Aerospace, and workshops.",
        href: "/programs",
        ctaLabel: "Explore Programs",
      },
      {
        number: "03",
        title: "For Colleges",
        description: "Campus AI sessions, Youth Connect, practical workshops, and institutional hackathons bringing building to campus.",
        href: "/for-colleges",
        ctaLabel: "Partner With Us",
      },
      {
        number: "04",
        title: "Community",
        description: "Student WhatsApp network, Vijayapura gatherings, peer showcases, and active @aibility.ai storytelling.",
        href: "/community",
        ctaLabel: "Join Community",
      },
    ]),
    styleConfigJson: JSON.stringify({
      themePreset: "soft",
      alignment: "left",
      spacingY: "normal",
      layoutVariant: "grid",
    }),
    visible: true,
    isDraft: false,
    order: 2,
  },
  {
    pageSlug: "home",
    sectionKey: "products",
    sectionType: "products_showcase",
    eyebrow: "BUILT IN-HOUSE",
    title: "In-House AI Products",
    subtitle:
      "Every product in our suite is engineered around an authentic operational need—never generic template demos.",
    buttonsJson: JSON.stringify([
      { label: "View All Products", href: "/products", variant: "outline" },
    ]),
    styleConfigJson: JSON.stringify({
      themePreset: "dark",
      alignment: "left",
      spacingY: "normal",
      layoutVariant: "grid",
    }),
    visible: true,
    isDraft: false,
    order: 3,
  },
  {
    pageSlug: "home",
    sectionKey: "programs",
    sectionType: "programs_showcase",
    eyebrow: "PRACTICAL LEARNING",
    title: "Programs & Training",
    subtitle:
      "Focused learning tracks designed to turn curiosity into disciplined engineering and competition readiness.",
    buttonsJson: JSON.stringify([
      { label: "Explore All Programs", href: "/programs", variant: "primary" },
      { label: "Hackathon Cohort", href: "/hackathon-cohort", variant: "secondary" },
    ]),
    styleConfigJson: JSON.stringify({
      themePreset: "light",
      alignment: "left",
      spacingY: "normal",
      layoutVariant: "editorial",
    }),
    visible: true,
    isDraft: false,
    order: 4,
  },
  {
    pageSlug: "home",
    sectionKey: "colleges",
    sectionType: "colleges_feature",
    eyebrow: "CAMPUS & INSTITUTIONAL COLLABORATIONS",
    title: "For Colleges & Youth Connect",
    subtitle:
      "Empowering engineering campuses, faculty coordinators, and student chapters through Youth Connect, applied workshops, and campus collaborations.",
    buttonsJson: JSON.stringify([
      { label: "Explore For Colleges", href: "/for-colleges", variant: "primary" },
      { label: "Request Campus Proposal", href: "/contact?type=College", variant: "outline" },
    ]),
    styleConfigJson: JSON.stringify({
      themePreset: "navy",
      alignment: "left",
      spacingY: "normal",
      layoutVariant: "split",
    }),
    visible: true,
    isDraft: false,
    order: 5,
  },
  {
    pageSlug: "home",
    sectionKey: "highlights",
    sectionType: "highlights_preview",
    eyebrow: "MONTHLY INNOVATION JOURNAL",
    title: "Aibility Highlights",
    subtitle:
      "Follow our verified monthly milestones across product releases, workshops, college sessions, and student builds.",
    buttonsJson: JSON.stringify([
      { label: "Open Highlights Archive", href: "/highlights", variant: "outline" },
    ]),
    styleConfigJson: JSON.stringify({
      themePreset: "light",
      alignment: "left",
      spacingY: "normal",
      layoutVariant: "editorial",
    }),
    visible: true,
    isDraft: false,
    order: 6,
  },
  {
    pageSlug: "home",
    sectionKey: "community",
    sectionType: "community_preview",
    eyebrow: "COMMUNITY & MEDIA",
    title: "Where Builders Belong",
    subtitle:
      "Connect with fellow learners across our WhatsApp builder community, @aibility.ai, and Vijayapura campus activities.",
    buttonsJson: JSON.stringify([
      { label: "Explore Community", href: "/community", variant: "primary" },
      { label: "Follow @aibility.ai", href: "https://instagram.com/aibility.ai", variant: "outline", openInNewTab: true },
    ]),
    styleConfigJson: JSON.stringify({
      themePreset: "soft",
      alignment: "left",
      spacingY: "normal",
      layoutVariant: "split",
    }),
    visible: true,
    isDraft: false,
    order: 7,
  },
  {
    pageSlug: "home",
    sectionKey: "leadership",
    sectionType: "leadership_spotlight",
    eyebrow: "FOUNDER & TEAM",
    title: "Built by Practitioners Who Teach What They Build",
    subtitle:
      "Leadership committed to accessible practical engineering, authentic product creation, and student-first mentorship.",
    buttonsJson: JSON.stringify([
      { label: "About Aibility", href: "/about", variant: "outline" },
    ]),
    styleConfigJson: JSON.stringify({
      themePreset: "dark",
      alignment: "left",
      spacingY: "normal",
      layoutVariant: "split",
    }),
    visible: true,
    isDraft: false,
    order: 8,
  },
  {
    pageSlug: "home",
    sectionKey: "trust",
    sectionType: "testimonials_or_credibility",
    eyebrow: "COMMITMENT TO REAL OUTCOMES",
    title: "Grounded Proof Over Empty Hype",
    subtitle:
      "We publish only verified feedback, real student artifacts, and honest product progress.",
    styleConfigJson: JSON.stringify({
      themePreset: "light",
      alignment: "left",
      spacingY: "normal",
      layoutVariant: "grid",
    }),
    visible: true,
    isDraft: false,
    order: 9,
  },
  {
    pageSlug: "home",
    sectionKey: "contact_cta",
    sectionType: "contact_banner",
    eyebrow: "START A CONVERSATION",
    title: "Have an initiative, campus collaboration, or product inquiry?",
    subtitle:
      "Reach out directly through our inquiry paths for students, colleges, and business teams.",
    buttonsJson: JSON.stringify([
      { label: "Contact Aibility", href: "/contact", variant: "primary" },
      { label: "Join Hackathon Cohort", href: "/hackathon-cohort", variant: "outline" },
    ]),
    styleConfigJson: JSON.stringify({
      themePreset: "dark",
      alignment: "center",
      spacingY: "spacious",
      layoutVariant: "banner",
    }),
    visible: true,
    isDraft: false,
    order: 10,
  },
];

export const DEFAULT_SYSTEM_PAGES = [
  { slug: "home", title: "Home", route: "/", isSystemPage: true, showInNav: false, layoutPreset: "hybrid-editorial", status: "published" as const, order: 0 },
  { slug: "products", title: "Products", route: "/products", isSystemPage: true, showInNav: true, layoutPreset: "showcase", status: "published" as const, order: 1 },
  { slug: "programs", title: "Programs", route: "/programs", isSystemPage: true, showInNav: true, layoutPreset: "editorial", status: "published" as const, order: 2 },
  { slug: "hackathon-cohort", title: "Hackathon Cohort", route: "/hackathon-cohort", isSystemPage: true, showInNav: false, layoutPreset: "scroll-journey", status: "published" as const, order: 3 },
  { slug: "for-colleges", title: "For Colleges", route: "/for-colleges", isSystemPage: true, showInNav: true, layoutPreset: "institutional", status: "published" as const, order: 4 },
  { slug: "community", title: "Community", route: "/community", isSystemPage: true, showInNav: true, layoutPreset: "community", status: "published" as const, order: 5 },
  { slug: "highlights", title: "Aibility Highlights", route: "/highlights", isSystemPage: true, showInNav: true, layoutPreset: "magazine", status: "published" as const, order: 6 },
  { slug: "about", title: "About", route: "/about", isSystemPage: true, showInNav: true, layoutPreset: "editorial", status: "published" as const, order: 7 },
  { slug: "contact", title: "Contact", route: "/contact", isSystemPage: true, showInNav: true, layoutPreset: "conversion", status: "published" as const, order: 8 },
];

export const DEFAULT_LEGAL_CONTENT = {
  privacy: {
    title: "Privacy Policy",
    updated: "2026",
    sections: [
      {
        heading: "1. Information We Collect",
        body: "When you submit an inquiry, cohort application, or college partnership request on aibility.co.in, we collect the contact and institutional details you voluntarily provide (such as your name, email address, phone/WhatsApp number, organisation/college, and message).",
      },
      {
        heading: "2. How We Use Information",
        body: "We use submitted details strictly to respond to your inquiry, coordinate educational cohorts or institutional collaborations, and deliver requested product or service follow-ups. We never sell personal contact details to third-party data brokers.",
      },
      {
        heading: "3. Data Storage & Contact",
        body: "Submitted form data is stored securely in our application database and routed to support@aibility.co.in for team response. You may request correction or deletion of your inquiry data at any time by writing to support@aibility.co.in.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    updated: "2026",
    sections: [
      {
        heading: "1. Website Use",
        body: "This website is operated by Aibility to share accurate information about our in-house AI products, educational cohorts, college initiatives, and community programs.",
      },
      {
        heading: "2. Intellectual Property",
        body: "All original branding, trademarks, product names (including Ascend, GuruShakti, ClinicDoot, TapBill, and ORBIT program materials), and educational frameworks belong to Aibility unless stated otherwise.",
      },
      {
        heading: "3. Program & Product Availability",
        body: "Specific cohort dates, workshop schedules, and institutional engagements are confirmed in official written communication following inquiry.",
      },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    updated: "2026",
    sections: [
      {
        heading: "1. Essential Storage",
        body: "Aibility uses minimal browser storage solely to remember authentication sessions for authorised administrators, preserve theme or accessibility preferences, and record your cookie notice acknowledgement.",
      },
      {
        heading: "2. Embedded Media",
        body: "When you choose to play external embedded videos (such as YouTube or Vimeo) or open approved 3D viewers, those third-party providers may apply their own privacy and cookie policies.",
      },
    ],
  },
};

export function parseJsonSafe<T>(raw: string | undefined | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
