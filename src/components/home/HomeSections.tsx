import { Link } from "react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  GraduationCap,
  MapPin,
  MessageCircle,
  Quote,
  Sparkles,
  ShieldCheck,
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
      "We partner directly with campuses and student chapters through Youth Connect and CodeBharat across Vijayapura, Pune, and beyond.",
  },
  {
    title: "Honest Verified Communication",
    description:
      "Zero fabricated metrics, fake guarantees, or artificial urgency—all batch schedules and outcomes are shared transparently.",
  },
];

function getThemeClasses(preset: SectionStyleConfig["themePreset"] | undefined) {
  switch (preset) {
    case "dark":
      return {
        wrapper: "bg-[#101828] text-white",
        muted: "text-slate-300",
        card: "bg-[#17243A] border-white/10 text-white",
        cardMuted: "text-slate-300",
        border: "border-white/10",
      };
    case "navy":
      return {
        wrapper: "bg-[#17243A] text-white",
        muted: "text-slate-300",
        card: "bg-[#101828]/80 border-white/15 text-white",
        cardMuted: "text-slate-300",
        border: "border-white/15",
      };
    case "soft":
      return {
        wrapper: "bg-[#F5F7FA] text-[#101828]",
        muted: "text-[#475467]",
        card: "bg-white border-[#E4E8F0] text-[#101828]",
        cardMuted: "text-[#475467]",
        border: "border-[#E4E8F0]",
      };
    case "light":
    default:
      return {
        wrapper: "bg-white text-[#101828]",
        muted: "text-[#475467]",
        card: "bg-[#F8FAFC] border-[#E4E8F0] text-[#101828]",
        cardMuted: "text-[#475467]",
        border: "border-[#E4E8F0]",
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
    "inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold transition-all whitespace-nowrap";
  const variantClass =
    btn.variant === "primary"
      ? "bg-[#C99A2E] text-[#101828] hover:bg-[#D8AA3F] shadow-sm"
      : btn.variant === "secondary"
        ? isDarkBg
          ? "bg-white text-[#101828] hover:bg-slate-100"
          : "bg-[#101828] text-white hover:bg-[#1E293B]"
        : isDarkBg
          ? "border border-white/25 text-white hover:bg-white/10"
          : "border border-[#CBD5E1] text-[#101828] hover:bg-[#F5F7FA]";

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
        <ArrowUpRight className="h-4 w-4" />
      </a>
    );
  }

  return (
    <Link key={`${btn.label}-${idx}`} to={btn.href} className={`${base} ${variantClass}`}>
      <span>{btn.label}</span>
      <ArrowRight className="h-4 w-4" />
    </Link>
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

  // 1. HERO SECTION
  if (section.sectionType === "hero") {
    return (
      <section
        className={`${theme.wrapper} pt-28 pb-20 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28 relative overflow-hidden border-b ${theme.border}`}
      >
        <div className="editorial-grid-bg absolute inset-0 pointer-events-none opacity-60" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              {section.eyebrow && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15">
                  <span className="h-2 w-2 rounded-full bg-[#C99A2E]" />
                  <span className="eyebrow-label text-[#FDE68A]">
                    {section.eyebrow}
                  </span>
                </div>
              )}

              <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.08] text-white">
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
            </div>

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

  // 2. EDITORIAL INTRO (BELIEVE / BUILD / BELONG)
  if (section.sectionType === "editorial_intro") {
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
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

          {items.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {items.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className={`p-7 rounded-2xl border ${theme.card} flex flex-col justify-between`}
                >
                  <div className="space-y-3">
                    <span className="text-xs font-mono font-bold text-[#C99A2E]">
                      {item.code || `0${idx + 1}`}
                    </span>
                    <h3 className="text-2xl font-bold tracking-tight">{item.title}</h3>
                    <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 3. FOUR PILLARS (Equal height, aligned bottom CTA)
  if (section.sectionType === "four_pillars") {
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((pillar, idx) => (
              <div
                key={`${pillar.title}-${idx}`}
                className={`p-6 sm:p-7 rounded-2xl border ${theme.card} flex flex-col h-full justify-between gap-6 hover:border-[#C99A2E]/60 transition-colors`}
              >
                <div className="space-y-3">
                  <span className="text-xs font-mono font-bold text-[#C99A2E]">
                    {pillar.number || `0${idx + 1}`}
                  </span>
                  <h3 className="text-xl font-bold">{pillar.title}</h3>
                  <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                    {pillar.description}
                  </p>
                </div>
                {pillar.href && (
                  <Link
                    to={pillar.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C99A2E] hover:underline mt-auto pt-3 border-t border-black/5 dark:border-white/10"
                  >
                    <span>{pillar.ctaLabel || "Learn More"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 4. PRODUCTS SHOWCASE (Clean symmetrical 3-column layout, zero blank beside ClinicDoot, clear visible titles)
  if (section.sectionType === "products_showcase") {
    const publishedProducts = data.products.filter((p) => p.status === "published");
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedProducts.map((product) => (
              <div
                key={product.slug}
                className={`rounded-2xl border ${theme.card} overflow-hidden flex flex-col h-full justify-between group hover:border-[#C99A2E]/60 transition-colors`}
              >
                <div>
                  {product.coverImage ? (
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#0F1624] border-b border-white/10">
                      <img
                        src={product.coverImage}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    </div>
                  ) : (
                    <div className="px-6 pt-6 pb-2 flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded bg-[#C99A2E]/15 text-[#C99A2E]">
                        {product.category}
                      </span>
                    </div>
                  )}

                  <div className="p-6 space-y-3">
                    {product.coverImage && (
                      <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                        {product.category}
                      </span>
                    )}
                    <h3 className="text-xl font-bold">{product.name}</h3>
                    <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                      {product.shortValueProp}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between gap-3 mt-auto">
                  <Link
                    to={`/products/${product.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#C99A2E] transition-colors"
                  >
                    <span>Explore {product.name}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {product.demoVerified && product.demoUrl ? (
                    <a
                      href={product.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#C99A2E] hover:underline inline-flex items-center gap-1"
                    >
                      Live Demo <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <Link
                      to={`/contact?topic=${encodeURIComponent(product.name)}`}
                      className="text-xs font-medium text-slate-300 hover:text-white"
                    >
                      Enquire
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 5. PROGRAMS SHOWCASE
  if (section.sectionType === "programs_showcase") {
    const publishedPrograms = data.programs.filter((p) => p.status === "published");
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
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

          <div className="divide-y divide-[#E4E8F0] border-t border-b border-[#E4E8F0]">
            {publishedPrograms.map((program, idx) => (
              <div
                key={program.slug}
                className="py-6 sm:py-7 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center"
              >
                <div className="lg:col-span-1 text-xs font-mono font-bold text-[#C99A2E]">
                  0{idx + 1}
                </div>
                <div className="lg:col-span-4 space-y-1">
                  <h3 className="text-xl font-bold text-[#101828]">
                    {program.name}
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
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101828] hover:text-[#C99A2E] transition-colors"
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 6. FOR COLLEGES / YOUTH CONNECT BANNER
  if (section.sectionType === "colleges_feature") {
    const collegeItems = data.colleges.filter((c) => c.status === "published").slice(0, 4);
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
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
              {buttons.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {buttons.map((b, i) => renderActionButton(b, true, i))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {collegeItems.map((col) => (
                <div
                  key={col.slug}
                  className="p-6 rounded-2xl bg-[#101828]/70 border border-white/15 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                      <GraduationCap className="h-3.5 w-3.5" />
                      <span>{col.programCategory.replace("_", " ")}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white">{col.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {col.description}
                    </p>
                  </div>
                  <Link
                    to="/for-colleges"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C99A2E] hover:text-white pt-2"
                  >
                    <span>Explore Campus Program</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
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

          {data.highlights.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data.highlights.slice(0, 3).map((item) => (
                <Link
                  key={item.slug}
                  to={`/highlights/${item.slug}`}
                  className={`rounded-2xl border ${theme.card} overflow-hidden flex flex-col h-full hover:border-[#C99A2E]/60 transition-colors`}
                >
                  {item.coverImage && (
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      loading="lazy"
                      className="w-full aspect-video object-cover border-b border-black/5"
                    />
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                        {item.category} · {item.monthSlug}
                      </span>
                      <h3 className="text-lg font-bold">{item.title}</h3>
                      <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                        {item.summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#667085] pt-2">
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
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                  <Sparkles className="h-4 w-4" /> Monthly Archive Ready
                </div>
                <h3 className="text-xl font-bold text-[#101828]">
                  Aibility Highlights Journal
                </h3>
                <p className="text-sm text-[#475467] leading-relaxed">
                  Monthly achievements, campus events, product launches, and student build showcases published via the Admin Highlights Manager appear here dynamically.
                </p>
              </div>
              <Link
                to="/highlights"
                className="px-5 py-2.5 rounded-lg bg-[#101828] text-white text-sm font-semibold hover:bg-[#17243A] transition-colors shrink-0"
              >
                Explore Highlights
              </Link>
            </div>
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.community.slice(0, 3).map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className={`p-6 rounded-2xl border ${theme.card} flex flex-col justify-between gap-5`}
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
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                    {item.description}
                  </p>
                </div>
                {item.externalUrl && (
                  item.externalUrl.startsWith("http") ? (
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101828] hover:text-[#C99A2E]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#C99A2E]" />
                      <span>{item.ctaLabel || "Open"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <Link
                      to={item.externalUrl}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101828] hover:text-[#C99A2E]"
                    >
                      <span>{item.ctaLabel || "Explore"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )
                )}
              </div>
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.leadership.map((leader) => (
              <div
                key={leader.name}
                className="p-7 rounded-2xl bg-[#17243A] border border-white/15 flex flex-col sm:flex-row items-start gap-6"
              >
                {leader.photoUrl ? (
                  <img
                    src={leader.photoUrl}
                    alt={leader.name}
                    loading="lazy"
                    className="h-24 w-24 rounded-xl object-cover border border-white/15 shrink-0"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-xl bg-[#C99A2E]/20 border border-[#C99A2E]/40 text-[#C99A2E] flex items-center justify-center font-bold text-2xl shrink-0">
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
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 10. TESTIMONIALS OR VERIFIED CREDIBILITY (Fixes truncated quotes & stray commas)
  if (section.sectionType === "testimonials_or_credibility") {
    const verifiedTestimonials = data.testimonials;
    return (
      <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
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

          {verifiedTestimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {verifiedTestimonials.map((t, i) => {
                const roleLine = [t.role?.trim(), t.company?.trim()]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <blockquote
                    key={`${t.name}-${i}`}
                    className={`p-7 rounded-2xl border ${theme.card} flex flex-col justify-between gap-6`}
                  >
                    <div className="space-y-4">
                      <Quote className="h-6 w-6 text-[#C99A2E]" />
                      <p className="text-sm leading-relaxed text-[#344054]">
                        {t.content}
                      </p>
                    </div>
                    <footer className="pt-4 border-t border-black/5 flex items-center gap-3">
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
                  </blockquote>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CREDIBILITY_PILLARS.map((item) => (
                <div
                  key={item.title}
                  className={`p-6 rounded-2xl border ${theme.card} space-y-2.5`}
                >
                  <ShieldCheck className="h-5 w-5 text-[#C99A2E]" />
                  <h3 className="text-base font-bold">{item.title}</h3>
                  <p className={`text-sm leading-relaxed ${theme.cardMuted}`}>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 11. CONTACT CTA / GENERIC CUSTOM BUILDER SECTION
  return (
    <section className={`${theme.wrapper} ${spacing} border-b ${theme.border}`}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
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
      </div>
    </section>
  );
}
