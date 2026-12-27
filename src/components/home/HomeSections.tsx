import { useRef, useState } from "react";
import { Link } from "react-router";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  MapPin,
  MessageCircle,
  Quote,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import {
  CollegeInitiativeRecord,
  CommunityItemRecord,
  PageSectionRecord,
  ProductRecord,
  ProgramRecord,
  SectionButtonConfig,
  SectionStyleConfig,
  parseJsonSafe,
} from "../../lib/defaultCmsData";
import { HeroArchitectureVisual } from "./HeroArchitectureVisual";
import { InteractiveCard } from "../shared/InteractiveCard";
import { ScrollReveal } from "../shared/ScrollMotion";
import { useCmsRuntime } from "../shared/DesignSystemProvider";
import { getProductWorkflowSteps } from "../../lib/productWorkflows";

export interface HighlightSummary {
  slug: string;
  monthSlug: string;
  title: string;
  summary: string;
  category: string;
  eventDate?: string;
  location?: string;
  coverImage?: string;
}

export interface LeadershipSummary {
  name: string;
  role: string;
  bio: string;
  photoUrl?: string;
  credentials?: string;
  linkedinUrl?: string;
}

export interface TestimonialSummary {
  name: string;
  role: string;
  company: string;
  content: string;
  avatar?: string;
  rating: number;
}

export interface DynamicHomeData {
  products: ProductRecord[];
  programs: ProgramRecord[];
  colleges: CollegeInitiativeRecord[];
  community: CommunityItemRecord[];
  highlights: HighlightSummary[];
  leadership: LeadershipSummary[];
  testimonials: TestimonialSummary[];
}

const CREDIBILITY_PILLARS = [
  {
    title: "Practical Implementation First",
    description:
      "Every cohort is built around hands-on problem framing, building, testing, and live demonstration rather than passive lecture slides.",
  },
  {
    title: "Real In-House Product Engineering",
    description:
      "Our instructors ship real software across Ascend, GuruShakti, ClinicDoot, TapBill, and AI workflow automation.",
  },
  {
    title: "Grounded Institutional Collaborations",
    description:
      "We partner directly with campuses and student chapters through Youth Connect and practical sessions across Vijayapura, Pune, and beyond.",
  },
  {
    title: "Honest Verified Communication",
    description:
      "Zero fabricated metrics, fake guarantees, or artificial urgency—all batch schedules and outcomes are shared transparently.",
  },
];

const CAMPUS_JOURNEY_STEPS = [
  { step: "01", label: "Youth Connect", sub: "Campus orientation" },
  { step: "02", label: "Applied Labs", sub: "Hands-on AI practice" },
  { step: "03", label: "Build Sprints", sub: "Collaborative prototyping" },
  { step: "04", label: "Hackathon Cohort", sub: "Demo & pitch day" },
];

function getThemeClasses(preset: SectionStyleConfig["themePreset"] | undefined) {
  switch (preset) {
    case "dark":
      return {
        wrapper: "bg-[#101828] text-white",
        muted: "text-slate-300",
        card: "bg-[#17243A] border-white/10 hover:border-[#C99A2E]/60 text-white",
        cardMuted: "text-slate-300",
        border: "border-white/10",
        spotlight: "rgba(59, 107, 255, 0.22)",
      };
    case "navy":
      return {
        wrapper: "bg-[#17243A] text-white",
        muted: "text-slate-300",
        card: "bg-[#101828]/85 border-white/15 hover:border-[#C99A2E]/70 text-white",
        cardMuted: "text-slate-300",
        border: "border-white/15",
        spotlight: "rgba(201, 154, 46, 0.20)",
      };
    case "soft":
      return {
        wrapper: "bg-[#F5F7FA] text-[#101828]",
        muted: "text-[#475467]",
        card: "bg-white border-[#E4E8F0] hover:border-[#C99A2E]/70 hover:shadow-lg text-[#101828]",
        cardMuted: "text-[#475467]",
        border: "border-[#E4E8F0]",
        spotlight: "rgba(201, 154, 46, 0.12)",
      };
    case "light":
    default:
      return {
        wrapper: "bg-white text-[#101828]",
        muted: "text-[#475467]",
        card: "bg-[#F8FAFC] border-[#E4E8F0] hover:border-[#C99A2E]/70 hover:bg-white hover:shadow-lg text-[#101828]",
        cardMuted: "text-[#475467]",
        border: "border-[#E4E8F0]",
        spotlight: "rgba(59, 107, 255, 0.09)",
      };
  }
}

function getSpacingClass(spacing: SectionStyleConfig["spacingY"] | undefined) {
  if (spacing === "compact") return "py-14 sm:py-16";
  if (spacing === "spacious") return "py-24 sm:py-28";
  return "py-20 sm:py-24";
}

function renderActionButton(
  btn: SectionButtonConfig,
  isDarkBg: boolean,
  idx: number,
) {
  const base =
    "group inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold transition-all duration-200 whitespace-nowrap hover:-translate-y-0.5 active:translate-y-0";
  const variantClass =
    btn.variant === "primary"
      ? "bg-[#C99A2E] text-[#101828] hover:bg-[#D8AA3F] shadow-sm hover:shadow-[0_10px_28px_-8px_rgba(201,154,46,0.55)]"
      : btn.variant === "secondary"
        ? isDarkBg
          ? "bg-white text-[#101828] hover:bg-slate-100 hover:shadow-lg"
          : "bg-[#101828] text-white hover:bg-[#1E293B] hover:shadow-lg"
        : isDarkBg
          ? "border border-white/25 text-white hover:bg-white/10 hover:border-white/50"
          : "border border-[#CBD5E1] text-[#101828] hover:bg-[#F5F7FA] hover:border-[#101828]";

  if (btn.openInNewTab || btn.href.startsWith("http")) {
    return (
      <a
        key={`${btn.label}-${idx}`}
        href={btn.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${base} ${variantClass}`}
      >
        <span>{btn.label}</span>
        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </a>
    );
  }

  return (
    <Link key={`${btn.label}-${idx}`} to={btn.href} className={`${base} ${variantClass}`}>
      <span>{btn.label}</span>
      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
    </Link>
  );
}

function HeroSection({
  section,
  buttons,
  mediaRefs,
  theme,
}: {
  section: PageSectionRecord;
  buttons: SectionButtonConfig[];
  mediaRefs: { heroImageUrl?: string; heroImageAlt?: string };
  theme: ReturnType<typeof getThemeClasses>;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const { design } = useCmsRuntime();
  const motionAllowed = design.animationsEnabled && !prefersReduced;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const textParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  return (
    <section
      ref={heroRef}
      className={`${theme.wrapper} pt-28 pb-16 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-24 relative overflow-hidden border-b ${theme.border}`}
    >
      <div className="editorial-grid-bg absolute inset-0 pointer-events-none opacity-65" />
      <div
        aria-hidden="true"
        className="absolute -top-32 right-0 w-[560px] h-[560px] rounded-full bg-[#3B6BFF]/10 blur-3xl pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <motion.div
            style={motionAllowed ? { y: textParallaxY, opacity: textOpacity } : undefined}
            initial={motionAllowed ? { opacity: 0, y: 22 } : undefined}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            {section.eyebrow && (
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-xs">
                <span className="h-2 w-2 rounded-full bg-[#C99A2E] animate-pulse" />
                <span className="eyebrow-label text-[#FDE68A]">{section.eyebrow}</span>
              </div>
            )}

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.06] text-white">
              {section.title}
            </h1>

            {section.subtitle && (
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                {section.subtitle}
              </p>
            )}

            {buttons.length > 0 && (
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                {buttons.map((b, i) => renderActionButton(b, true, i))}
              </div>
            )}
          </motion.div>

          <div className="lg:col-span-6">
            <HeroArchitectureVisual
              mediaUrl={mediaRefs.heroImageUrl}
              mediaAlt={mediaRefs.heroImageAlt}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function InteractiveProductsStage({
  section,
  data,
  buttons,
  theme,
  isDark,
  spacing,
}: {
  section: PageSectionRecord;
  data: DynamicHomeData;
  buttons: SectionButtonConfig[];
  theme: ReturnType<typeof getThemeClasses>;
  isDark: boolean;
  spacing: string;
}) {
  const publishedProducts = data.products.filter((p) => p.status === "published");
  const [selectedSlug, setSelectedSlug] = useState(publishedProducts[0]?.slug || "ascend");
  const activeProduct =
    publishedProducts.find((p) => p.slug === selectedSlug) || publishedProducts[0];
  const workflowSteps = activeProduct
    ? getProductWorkflowSteps(activeProduct.slug, activeProduct.features)
    : [];

  return (
    <section className={`${theme.wrapper} ${spacing} border-b ${theme.border} relative overflow-hidden`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 relative z-10">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              {section.eyebrow && (
                <p className="eyebrow-label text-[#C99A2E]">{section.eyebrow}</p>
              )}
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className={`text-base leading-relaxed ${theme.muted}`}>
                  {section.subtitle}
                </p>
              )}
            </div>
            {buttons.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {buttons.map((b, i) => renderActionButton(b, isDark, i))}
              </div>
            )}
          </div>
        </ScrollReveal>

        {/* Clean Interactive Master-Detail Stage (Zero button wall at top; hover or click items for 60-70% product depth) */}
        {activeProduct && (
          <ScrollReveal delay={0.08}>
            <div className="rounded-2xl bg-[#141E30] border border-white/15 overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12">
              {/* Left Index */}
              <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0F1726] divide-y divide-white/10">
                {publishedProducts.map((prod, idx) => {
                  const selected = prod.slug === activeProduct.slug;
                  return (
                    <div
                      key={prod.slug}
                      role="button"
                      tabIndex={0}
                      onMouseEnter={() => setSelectedSlug(prod.slug)}
                      onClick={() => setSelectedSlug(prod.slug)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedSlug(prod.slug);
                        }
                      }}
                      className={`p-5 cursor-pointer transition-all duration-200 relative group flex items-center justify-between gap-3 ${
                        selected
                          ? "bg-white/[0.08] text-white"
                          : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="active-product-bar"
                          className="absolute left-0 top-0 bottom-0 w-1 bg-[#C99A2E]"
                        />
                      )}
                      <div className="min-w-0 pl-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-[11px] font-mono text-[#C99A2E]">
                            0{idx + 1}
                          </span>
                          <span className="text-base font-bold truncate">
                            {prod.name}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                          {prod.category}
                        </p>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                          selected
                            ? "text-[#C99A2E] translate-x-0.5"
                            : "text-slate-500 group-hover:translate-x-0.5"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Right Deep-Dive Interactive Canvas */}
              <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProduct.slug}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-7"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                      <div className="space-y-2 max-w-xl">
                        <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C99A2E]">
                          {activeProduct.category}
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                          {activeProduct.name}
                        </h3>
                        <p className="text-sm font-medium text-slate-200">
                          {activeProduct.shortValueProp}
                        </p>
                      </div>

                      {activeProduct.demoVerified && activeProduct.demoUrl ? (
                        <a
                          href={activeProduct.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C99A2E] hover:underline shrink-0"
                        >
                          Live Demo <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <Link
                          to={`/products/${activeProduct.slug}`}
                          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#C99A2E] hover:text-white transition-colors shrink-0"
                        >
                          <span>Full Architecture</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>
                      )}
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed">
                      {activeProduct.fullDescription}
                    </p>

                    {(activeProduct.coverImage || activeProduct.screenshots?.[0]) && (
                      <div className="rounded-xl overflow-hidden border border-white/10 bg-[#0B111E]">
                        <img
                          src={activeProduct.coverImage || activeProduct.screenshots[0]}
                          alt={`${activeProduct.name} product preview`}
                          loading="lazy"
                          className="w-full max-h-60 object-cover"
                        />
                      </div>
                    )}

                    {/* Animated 4-Step Workflow */}
                    <div className="space-y-3">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                        How It Works
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {workflowSteps.map((step, sIdx) => (
                          <motion.div
                            key={step.code}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25, delay: sIdx * 0.06 }}
                            className="p-3.5 rounded-xl bg-[#0B111E] border border-white/10 hover:border-[#C99A2E]/60 transition-colors"
                          >
                            <span className="text-[10px] font-mono font-bold text-[#C99A2E]">
                              STEP {step.code}
                            </span>
                            <div className="text-xs font-bold text-white mt-1">
                              {step.label}
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                              {step.detail}
                            </p>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Capabilities & Benefits */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                          Core Capabilities
                        </div>
                        <ul className="space-y-1.5">
                          {activeProduct.features.map((f) => (
                            <li key={f} className="flex items-start gap-2 text-xs text-slate-200">
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#C99A2E] shrink-0 mt-0.5" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                          Practical Value & Stack
                        </div>
                        <ul className="space-y-1.5">
                          {activeProduct.benefits.map((b) => (
                            <li key={b} className="flex items-start gap-2 text-xs text-slate-300">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#3B6BFF] mt-1.5 shrink-0" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {activeProduct.techHighlights.map((t) => (
                            <span
                              key={t}
                              className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-300"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </ScrollReveal>
        )}

        {/* Interactive Hover-Reveal Cards (Zero Walkthrough Button Noise) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {publishedProducts.map((product, idx) => {
            const steps = getProductWorkflowSteps(product.slug, product.features);
            const cardPhoto = product.coverImage || product.screenshots?.[0];
            return (
              <ScrollReveal key={product.slug} delay={idx * 0.05}>
                <InteractiveCard
                  spotlightColor="rgba(59, 107, 255, 0.22)"
                  className={`rounded-2xl border ${theme.card} h-full group cursor-pointer`}
                  onClick={() => setSelectedSlug(product.slug)}
                >
                  {cardPhoto && (
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#0B111E]">
                      <img
                        src={cardPhoto}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="p-6 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded bg-[#C99A2E]/15 text-[#C99A2E]">
                        {product.category}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#C99A2E] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>
                    <h3 className="text-xl font-bold text-white group-hover:text-[#FDE68A] transition-colors">
                      {product.name}
                    </h3>
                    <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                      {product.shortValueProp}
                    </p>

                    {/* Progressive understanding preview directly inside card */}
                    <div className="pt-2 space-y-2 border-t border-white/10">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                        Workflow Overview
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {steps.slice(0, 4).map((st) => (
                          <div
                            key={st.code}
                            className="px-2.5 py-1.5 rounded bg-white/[0.04] border border-white/10 text-[11px] text-slate-200 group-hover:border-[#C99A2E]/40 transition-colors"
                          >
                            <span className="text-[#C99A2E] font-mono mr-1">{st.code}</span>
                            {st.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <Link
                      to={`/products/${product.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-white group-hover:text-[#C99A2E] transition-colors"
                    >
                      <span>Explore {product.name}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <span className="text-[11px] text-slate-400 group-hover:text-slate-200 transition-colors">
                      {product.features.length} key capabilities
                    </span>
                  </div>
                </InteractiveCard>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function InteractiveProgramsSection({
  section,
  data,
  buttons,
  theme,
  isDark,
  spacing,
}: {
  section: PageSectionRecord;
  data: DynamicHomeData;
  buttons: SectionButtonConfig[];
  theme: ReturnType<typeof getThemeClasses>;
  isDark: boolean;
  spacing: string;
}) {
  const publishedPrograms = data.programs.filter((p) => p.status === "published");
  const [expandedSlug, setExpandedSlug] = useState<string>(publishedPrograms[0]?.slug || "");

  return (
    <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              {section.eyebrow && (
                <p className="eyebrow-label text-[#C99A2E]">{section.eyebrow}</p>
              )}
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className={`text-base leading-relaxed ${theme.muted}`}>
                  {section.subtitle}
                </p>
              )}
            </div>
            {buttons.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {buttons.map((b, i) => renderActionButton(b, isDark, i))}
              </div>
            )}
          </div>
        </ScrollReveal>

        <div className="divide-y divide-[#E4E8F0] border-t border-b border-[#E4E8F0]">
          {publishedPrograms.map((program, idx) => {
            const isOpen = expandedSlug === program.slug;
            return (
              <ScrollReveal key={program.slug} delay={idx * 0.04}>
                <div
                  onMouseEnter={() => setExpandedSlug(program.slug)}
                  onClick={() => setExpandedSlug(program.slug)}
                  className={`py-6 sm:py-7 px-3 sm:px-5 -mx-3 sm:-mx-5 rounded-xl cursor-pointer transition-all duration-200 ${
                    isOpen ? "bg-[#F5F7FA]" : "hover:bg-[#F8FAFC]"
                  }`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
                    <div className="lg:col-span-1 text-xs font-mono font-bold text-[#C99A2E]">
                      0{idx + 1}
                    </div>
                    <div className="lg:col-span-4 space-y-1">
                      <h3 className="text-xl font-bold text-[#101828] flex items-center gap-2">
                        <span>{program.name}</span>
                        <ChevronRight
                          className={`h-4 w-4 text-[#C99A2E] transition-transform duration-200 ${
                            isOpen ? "rotate-90" : ""
                          }`}
                        />
                      </h3>
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#667085]">
                        {program.duration} {program.mode ? `· ${program.mode}` : ""}
                      </p>
                    </div>
                    <div className="lg:col-span-5">
                      <p className="text-sm text-[#475467] leading-relaxed">
                        {program.description}
                      </p>
                    </div>
                    <div className="lg:col-span-2 flex lg:justify-end">
                      <Link
                        to={program.externalRoute || `/programs/${program.slug}`}
                        className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#101828] hover:text-[#C99A2E] transition-colors"
                      >
                        <span>Explore</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isOpen && program.skills.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 lg:pl-[8.5%] flex flex-wrap gap-2">
                          {program.skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-3 py-1 rounded-full bg-white border border-[#E4E8F0] text-xs font-medium text-[#344054]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function DynamicPageSection({
  section,
  data,
  isPreview = false,
}: {
  section: PageSectionRecord;
  data: DynamicHomeData;
  isPreview?: boolean;
}) {
  if (!section.visible && !isPreview) return null;

  const styleCfg = parseJsonSafe<SectionStyleConfig>(section.styleConfigJson, {
    themePreset: "light",
    alignment: "left",
    spacingY: "normal",
    layoutVariant: "editorial",
  });

  const theme = getThemeClasses(styleCfg.themePreset);
  const isDark = styleCfg.themePreset === "dark" || styleCfg.themePreset === "navy";
  const spacing = getSpacingClass(styleCfg.spacingY);
  const buttons = parseJsonSafe<SectionButtonConfig[]>(section.buttonsJson, []);
  const items = parseJsonSafe<Array<Record<string, string>>>(section.itemsJson, []);
  const mediaRefs = parseJsonSafe<{ heroImageUrl?: string; heroImageAlt?: string }>(
    section.mediaRefsJson,
    {},
  );

  const alignClass =
    styleCfg.alignment === "center" ? "text-center mx-auto" : "text-left";

  // 1. HERO
  if (section.sectionType === "hero") {
    return (
      <HeroSection
        section={section}
        buttons={buttons}
        mediaRefs={mediaRefs}
        theme={theme}
      />
    );
  }

  // 2. EDITORIAL INTRO (BELIEVE / BUILD / BELONG)
  if (section.sectionType === "editorial_intro") {
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <ScrollReveal>
            <div className={`max-w-3xl space-y-4 ${alignClass}`}>
              {section.eyebrow && (
                <p className="eyebrow-label text-[#C99A2E]">{section.eyebrow}</p>
              )}
              <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.15]">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className={`text-base sm:text-lg leading-relaxed ${theme.muted}`}>
                  {section.subtitle}
                </p>
              )}
            </div>
          </ScrollReveal>

          {items.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {items.map((item, idx) => (
                <ScrollReveal key={`${item.title}-${idx}`} delay={idx * 0.08}>
                  <InteractiveCard
                    spotlightColor={theme.spotlight}
                    className={`p-7 rounded-2xl border ${theme.card} h-full group`}
                  >
                    <div className="space-y-3">
                      <span className="inline-block text-xs font-mono font-bold text-[#C99A2E] group-hover:scale-110 transition-transform origin-left">
                        {item.code || `0${idx + 1}`}
                      </span>
                      <h3 className="text-2xl font-bold tracking-tight">{item.title}</h3>
                      <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                        {item.description}
                      </p>
                    </div>
                  </InteractiveCard>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 3. FOUR CORE PILLARS
  if (section.sectionType === "four_pillars") {
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <ScrollReveal>
            <div className={`max-w-3xl space-y-3 ${alignClass}`}>
              {section.eyebrow && (
                <p className="eyebrow-label text-[#C99A2E]">{section.eyebrow}</p>
              )}
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className={`text-base leading-relaxed ${theme.muted}`}>
                  {section.subtitle}
                </p>
              )}
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((pillar, idx) => (
              <ScrollReveal key={`${pillar.title}-${idx}`} delay={idx * 0.06}>
                <InteractiveCard
                  spotlightColor={theme.spotlight}
                  className={`p-6 sm:p-7 rounded-2xl border ${theme.card} h-full group`}
                >
                  <div className="space-y-3">
                    <span className="text-xs font-mono font-bold text-[#C99A2E]">
                      {pillar.number || `0${idx + 1}`}
                    </span>
                    <h3 className="text-xl font-bold group-hover:text-[#C99A2E] transition-colors">
                      {pillar.title}
                    </h3>
                    <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                      {pillar.description}
                    </p>
                  </div>
                  {pillar.href && (
                    <Link
                      to={pillar.href}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C99A2E] hover:underline mt-6 pt-3 border-t border-black/5 dark:border-white/10"
                    >
                      <span>{pillar.ctaLabel || "Learn More"}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  )}
                </InteractiveCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 4. PRODUCTS SHOWCASE
  if (section.sectionType === "products_showcase") {
    return (
      <InteractiveProductsStage
        section={section}
        data={data}
        buttons={buttons}
        theme={theme}
        isDark={isDark}
        spacing={spacing}
      />
    );
  }

  // 5. PROGRAMS SHOWCASE
  if (section.sectionType === "programs_showcase") {
    return (
      <InteractiveProgramsSection
        section={section}
        data={data}
        buttons={buttons}
        theme={theme}
        isDark={isDark}
        spacing={spacing}
      />
    );
  }

  // 6. FOR COLLEGES / YOUTH CONNECT
  if (section.sectionType === "colleges_feature") {
    const collegeItems = data.colleges.filter((c) => c.status === "published").slice(0, 4);
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border} relative overflow-hidden`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <ScrollReveal className="lg:col-span-5 space-y-5">
              {section.eyebrow && (
                <p className="eyebrow-label text-[#C99A2E]">{section.eyebrow}</p>
              )}
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className="text-base text-slate-300 leading-relaxed">
                  {section.subtitle}
                </p>
              )}

              {/* Connected Campus Journey Visual Path */}
              <div className="pt-2 grid grid-cols-2 gap-2.5">
                {CAMPUS_JOURNEY_STEPS.map((st) => (
                  <div
                    key={st.step}
                    className="p-3 rounded-xl bg-white/[0.05] border border-white/10 hover:border-[#C99A2E]/60 transition-colors"
                  >
                    <span className="text-[10px] font-mono font-bold text-[#C99A2E]">
                      {st.step}
                    </span>
                    <div className="text-xs font-bold text-white mt-0.5">{st.label}</div>
                    <div className="text-[11px] text-slate-400">{st.sub}</div>
                  </div>
                ))}
              </div>

              {buttons.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {buttons.map((b, i) => renderActionButton(b, true, i))}
                </div>
              )}
            </ScrollReveal>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {collegeItems.map((col, idx) => (
                <ScrollReveal key={col.slug} delay={idx * 0.07}>
                  <InteractiveCard
                    spotlightColor="rgba(201, 154, 46, 0.22)"
                    className="p-6 rounded-2xl bg-[#101828]/80 border border-white/15 hover:border-[#C99A2E]/70 h-full group"
                  >
                    <div className="space-y-2.5">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                        <GraduationCap className="h-3.5 w-3.5" />
                        <span>{col.programCategory.replace("_", " ")}</span>
                      </div>
                      <h3 className="text-lg font-bold text-white group-hover:text-[#FDE68A] transition-colors">
                        {col.title}
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {col.description}
                      </p>
                    </div>
                    <Link
                      to="/for-colleges"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C99A2E] hover:text-white pt-4"
                    >
                      <span>Explore Campus Program</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </InteractiveCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 7. AIBILITY HIGHLIGHTS PREVIEW
  if (section.sectionType === "highlights_preview") {
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                {section.eyebrow && (
                  <p className="eyebrow-label text-[#C99A2E]">{section.eyebrow}</p>
                )}
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className={`text-base leading-relaxed ${theme.muted}`}>
                    {section.subtitle}
                  </p>
                )}
              </div>
              {buttons.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {buttons.map((b, i) => renderActionButton(b, isDark, i))}
                </div>
              )}
            </div>
          </ScrollReveal>

          {data.highlights.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data.highlights.slice(0, 3).map((item, idx) => (
                <ScrollReveal key={item.slug} delay={idx * 0.06}>
                  <InteractiveCard
                    spotlightColor={theme.spotlight}
                    className={`rounded-2xl border ${theme.card} h-full group`}
                  >
                    <Link to={`/highlights/${item.slug}`} className="flex flex-col h-full justify-between">
                      <div>
                        {item.coverImage && (
                          <div className="aspect-video overflow-hidden border-b border-black/5">
                            <img
                              src={item.coverImage}
                              alt={item.title}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                        )}
                        <div className="p-6 space-y-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                            {item.category} · {item.monthSlug}
                          </span>
                          <h3 className="text-lg font-bold group-hover:text-[#C99A2E] transition-colors">
                            {item.title}
                          </h3>
                          <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                            {item.summary}
                          </p>
                        </div>
                      </div>
                      <div className="px-6 py-4 flex items-center gap-3 text-xs text-[#667085] border-t border-black/5">
                        {item.eventDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" /> {item.eventDate}
                          </span>
                        )}
                        {item.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" /> {item.location}
                          </span>
                        )}
                      </div>
                    </Link>
                  </InteractiveCard>
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <ScrollReveal delay={0.08}>
              <InteractiveCard
                spotlightColor="rgba(201, 154, 46, 0.14)"
                className="rounded-2xl border border-[#E4E8F0] bg-[#F8FAFC] p-8 sm:p-10"
              >
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                      <Sparkles className="h-4 w-4" /> Monthly Archive
                    </div>
                    <h3 className="text-xl font-bold text-[#101828]">
                      Aibility Highlights Journal
                    </h3>
                    <p className="text-sm text-[#475467] leading-relaxed">
                      Monthly achievements, campus events, product launches, and student build showcases published via the Admin Highlights Manager appear dynamically in this archive.
                    </p>
                  </div>
                  <Link
                    to="/highlights"
                    className="group px-5 py-2.5 rounded-lg bg-[#101828] text-white text-sm font-semibold hover:bg-[#17243A] transition-all inline-flex items-center gap-2 shrink-0"
                  >
                    <span>Explore Highlights</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </InteractiveCard>
            </ScrollReveal>
          )}
        </div>
      </section>
    );
  }

  // 8. COMMUNITY PREVIEW
  if (section.sectionType === "community_preview") {
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                {section.eyebrow && (
                  <p className="eyebrow-label text-[#C99A2E]">{section.eyebrow}</p>
                )}
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className={`text-base leading-relaxed ${theme.muted}`}>
                    {section.subtitle}
                  </p>
                )}
              </div>
              {buttons.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {buttons.map((b, i) => renderActionButton(b, isDark, i))}
                </div>
              )}
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.community.slice(0, 3).map((item, idx) => (
              <ScrollReveal key={`${item.title}-${idx}`} delay={idx * 0.06}>
                <InteractiveCard
                  spotlightColor={theme.spotlight}
                  className={`p-6 rounded-2xl border ${theme.card} h-full group`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                        {item.category.replace("_", " ")}
                      </span>
                      {item.location && (
                        <span className="text-xs text-[#667085]">{item.location}</span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold group-hover:text-[#C99A2E] transition-colors">
                      {item.title}
                    </h3>
                    <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                      {item.description}
                    </p>
                  </div>
                  {item.externalUrl && (
                    <div className="pt-5">
                      {item.externalUrl.startsWith("http") ? (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101828] hover:text-[#C99A2E]"
                        >
                          <MessageCircle className="h-4 w-4 text-[#C99A2E]" />
                          <span>{item.ctaLabel || "Open"}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </a>
                      ) : (
                        <Link
                          to={item.externalUrl}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101828] hover:text-[#C99A2E]"
                        >
                          <span>{item.ctaLabel || "Explore"}</span>
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                      )}
                    </div>
                  )}
                </InteractiveCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 9. LEADERSHIP SPOTLIGHT
  if (section.sectionType === "leadership_spotlight") {
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                {section.eyebrow && (
                  <p className="eyebrow-label text-[#C99A2E]">{section.eyebrow}</p>
                )}
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className="text-base text-slate-300 leading-relaxed">
                    {section.subtitle}
                  </p>
                )}
              </div>
              {buttons.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {buttons.map((b, i) => renderActionButton(b, true, i))}
                </div>
              )}
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.leadership.map((leader, idx) => (
              <ScrollReveal key={leader.name} delay={idx * 0.08}>
                <InteractiveCard
                  spotlightColor="rgba(201, 154, 46, 0.22)"
                  className="p-7 rounded-2xl bg-[#17243A] border border-white/15 hover:border-[#C99A2E]/60 h-full group"
                >
                  <div className="flex flex-col sm:flex-row items-start gap-6">
                    {leader.photoUrl ? (
                      <img
                        src={leader.photoUrl}
                        alt={leader.name}
                        loading="lazy"
                        className="h-24 w-24 rounded-xl object-cover border border-white/15 shrink-0"
                      />
                    ) : (
                      <div className="h-20 w-20 rounded-xl bg-[#C99A2E]/20 border border-[#C99A2E]/40 text-[#C99A2E] flex items-center justify-center font-bold text-2xl shrink-0 group-hover:scale-105 transition-transform">
                        {leader.name
                          .split(" ")
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                    )}
                    <div className="space-y-2.5">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                          {leader.role}
                        </span>
                        <h3 className="text-xl font-bold text-white mt-0.5">{leader.name}</h3>
                        {leader.credentials && (
                          <p className="text-xs text-slate-400 mt-0.5">{leader.credentials}</p>
                        )}
                      </div>
                      <p className="text-sm text-slate-300 leading-relaxed">{leader.bio}</p>
                      {leader.linkedinUrl && (
                        <a
                          href={leader.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#C99A2E] hover:underline"
                        >
                          LinkedIn Profile <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </InteractiveCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 10. TESTIMONIALS OR VERIFIED CREDIBILITY
  if (section.sectionType === "testimonials_or_credibility") {
    const verifiedTestimonials = data.testimonials;
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <ScrollReveal>
            <div className={`max-w-2xl space-y-3 ${alignClass}`}>
              {section.eyebrow && (
                <p className="eyebrow-label text-[#C99A2E]">{section.eyebrow}</p>
              )}
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className={`text-base leading-relaxed ${theme.muted}`}>
                  {section.subtitle}
                </p>
              )}
            </div>
          </ScrollReveal>

          {verifiedTestimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {verifiedTestimonials.map((t, i) => {
                const roleLine = [t.role?.trim(), t.company?.trim()]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <ScrollReveal key={`${t.name}-${i}`} delay={i * 0.06}>
                    <InteractiveCard
                      spotlightColor={theme.spotlight}
                      className={`p-7 rounded-2xl border ${theme.card} h-full`}
                    >
                      <div className="space-y-4">
                        <Quote className="h-6 w-6 text-[#C99A2E]" />
                        <p className="text-sm leading-relaxed text-[#344054]">
                          {t.content}
                        </p>
                      </div>
                      <footer className="pt-4 mt-6 border-t border-black/5 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-[#101828] text-white flex items-center justify-center text-xs font-bold shrink-0">
                          <UserCheck className="h-4 w-4 text-[#C99A2E]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#101828] truncate">
                            {t.name}
                          </div>
                          {roleLine && (
                            <div className="text-xs text-[#667085] truncate">{roleLine}</div>
                          )}
                        </div>
                      </footer>
                    </InteractiveCard>
                  </ScrollReveal>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CREDIBILITY_PILLARS.map((item, idx) => (
                <ScrollReveal key={item.title} delay={idx * 0.06}>
                  <InteractiveCard
                    spotlightColor={theme.spotlight}
                    className={`p-6 rounded-2xl border ${theme.card} h-full group`}
                  >
                    <div className="space-y-2.5">
                      <ShieldCheck className="h-5 w-5 text-[#C99A2E] group-hover:scale-110 transition-transform" />
                      <h3 className="text-base font-bold">{item.title}</h3>
                      <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                        {item.description}
                      </p>
                    </div>
                  </InteractiveCard>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 11. CONTACT CTA / GENERIC CUSTOM BUILDER SECTION
  return (
    <section className={`${theme.wrapper} ${spacing} border-b ${theme.border} relative overflow-hidden`}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 relative z-10">
        <ScrollReveal>
          <div className={`space-y-4 ${alignClass}`}>
            {section.eyebrow && (
              <p className="eyebrow-label text-[#C99A2E]">{section.eyebrow}</p>
            )}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12]">
              {section.title}
            </h2>
            {section.subtitle && (
              <p
                className={`text-base sm:text-lg leading-relaxed max-w-2xl ${
                  styleCfg.alignment === "center" ? "mx-auto" : ""
                } ${theme.muted}`}
              >
                {section.subtitle}
              </p>
            )}
            {section.body && (
              <div className={`text-sm leading-relaxed whitespace-pre-line ${theme.muted}`}>
                {section.body}
              </div>
            )}
            {items.length > 0 && (
              <ul className="space-y-2 pt-2 text-sm text-left max-w-xl mx-auto">
                {items.map((it, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#C99A2E] shrink-0 mt-0.5" />
                    <span>{it.title || it.label || it.description}</span>
                  </li>
                ))}
              </ul>
            )}
            {buttons.length > 0 && (
              <div
                className={`flex flex-wrap gap-3.5 pt-4 ${
                  styleCfg.alignment === "center" ? "justify-center" : ""
                }`}
              >
                {buttons.map((b, i) => renderActionButton(b, isDark, i))}
              </div>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
