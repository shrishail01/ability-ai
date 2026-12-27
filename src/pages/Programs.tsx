import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { DEFAULT_PROGRAMS, ProgramRecord } from "../lib/defaultCmsData";
import { ArrowRight, CheckCircle2, Clock, GraduationCap } from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";
import { InteractiveCard } from "../components/shared/InteractiveCard";
import { ScrollProgressBar, ScrollReveal } from "../components/shared/ScrollMotion";

function ProgramsContent({ items }: { items: ProgramRecord[] }) {
  const published = items.filter((p) => p.status === "published");

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <ScrollProgressBar />
      <SeoHead
        route="/programs"
        title="Programs | Aibility — Hands-on AI Training, Hackathon Cohort, Cybersecurity & ORBIT"
        description="Explore Aibility's practical learning programs: 35–45 Day Hands-on AI Training, Hackathon Cohort, Cybersecurity Training, ORBIT Aerospace Program, and Short Practical Workshops."
      />

      <section className="bg-[#101828] text-white pt-32 pb-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15">
            <GraduationCap className="h-3.5 w-3.5 text-[#C99A2E]" />
            <span className="eyebrow-label text-[#FDE68A]">Practical Programs & Cohorts</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl">
            Learn by Building. Compete With Clarity.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Industry-oriented technical cohorts, hackathon preparation journeys, cybersecurity workshops, and interdisciplinary initiatives crafted for serious learners.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {published.map((program, idx) => (
            <ScrollReveal key={program.slug} delay={idx * 0.05}>
              <InteractiveCard
                spotlightColor="rgba(201, 154, 46, 0.12)"
                tiltStrength={2.5}
                className="rounded-2xl bg-white border border-[#E4E8F0] hover:border-[#C99A2E]/70 hover:shadow-xl p-7 sm:p-9 shadow-xs group"
              >
                <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-mono font-bold text-[#C99A2E]">
                    PROGRAM 0{idx + 1}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md bg-[#F5F7FA] border border-[#E4E8F0] text-[#475467]">
                    <Clock className="h-3.5 w-3.5 text-[#C99A2E]" />
                    {program.duration}
                  </span>
                  {program.mode && (
                    <span className="text-xs text-[#667085]">{program.mode}</span>
                  )}
                </div>

                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101828]">
                    {program.name}
                  </h2>
                  {program.subtitle && (
                    <p className="text-sm font-medium text-[#667085] mt-1">
                      {program.subtitle}
                    </p>
                  )}
                </div>

                <p className="text-sm sm:text-base text-[#344054] leading-relaxed">
                  {program.description}
                </p>

                {program.eligibility && (
                  <p className="text-xs text-[#667085]">
                    <strong>Who it's for:</strong> {program.eligibility}
                  </p>
                )}

                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to={program.externalRoute || `/programs/${program.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#101828] text-white text-sm font-semibold hover:bg-[#17243A] transition-colors"
                  >
                    <span>{program.ctaLabel || "Explore Program"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={`/contact?topic=${encodeURIComponent(program.name)}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#CBD5E1] text-[#101828] text-sm font-semibold hover:bg-[#F5F7FA] transition-colors"
                  >
                    <span>Enquire / Schedule</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#F8FAFC] border border-[#E4E8F0] p-6 space-y-4">
                {program.coverImage && (
                  <img
                    src={program.coverImage}
                    alt={program.name}
                    loading="lazy"
                    className="w-full aspect-video object-cover rounded-lg border border-[#E4E8F0] mb-2"
                  />
                )}
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#667085]">
                  Core Skills & Outcomes
                </h3>
                <ul className="space-y-2.5">
                  {program.skills.map((s) => (
                    <li
                      key={s}
                      className="flex items-start gap-2.5 text-sm text-[#1D2939]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#C99A2E] shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
                </article>
              </InteractiveCard>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </main>
  );
}

function LiveProgramsPage() {
  const rows = useQuery(api.cmsDomain.listPrograms, { includeDrafts: false });
  return (
    <ProgramsContent items={rows && rows.length > 0 ? rows : DEFAULT_PROGRAMS} />
  );
}

export default function Programs() {
  return (
    <CmsErrorBoundary fallback={<ProgramsContent items={DEFAULT_PROGRAMS} />}>
      <LiveProgramsPage />
    </CmsErrorBoundary>
  );
}
