import { Link, useParams } from "react-router";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { DEFAULT_PROGRAMS, ProgramRecord } from "../lib/defaultCmsData";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { ImageSlider } from "../components/shared/ImageSlider";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";

function ProgramDetailView({ program }: { program: ProgramRecord }) {
  const media = [
    ...(program.coverImage ? [program.coverImage] : []),
    ...program.gallery,
  ].filter(Boolean);

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <SeoHead
        route={`/programs/${program.slug}`}
        title={`${program.name} | Aibility Programs`}
        description={program.description}
      />

      <section className="bg-[#101828] text-white pt-32 pb-18 border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/programs"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Programs
          </Link>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-[#FDE68A]">
              <Clock className="h-3.5 w-3.5 text-[#C99A2E]" />
              <span>{program.duration}</span>
              {program.mode && <span>· {program.mode}</span>}
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
              {program.name}
            </h1>
            {program.subtitle && (
              <p className="text-lg text-slate-300">{program.subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {program.externalRoute && (
              <Link
                to={program.externalRoute}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C99A2E] text-[#101828] text-sm font-semibold hover:bg-[#D8AA3F]"
              >
                <span>Open Interactive Experience</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link
              to={`/contact?topic=${encodeURIComponent(program.name)}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white text-[#101828] text-sm font-semibold hover:bg-slate-100"
            >
              <span>{program.ctaLabel || "Enquire for Next Cohort"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {media.length > 0 && (
            <ImageSlider
              images={media}
              altPrefix={program.name}
              className="aspect-video border border-[#E4E8F0]"
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#101828]">Program Overview</h2>
              <p className="text-base text-[#344054] leading-relaxed">
                {program.description}
              </p>
              {program.eligibility && (
                <div className="p-4 rounded-xl bg-[#F5F7FA] border border-[#E4E8F0] text-sm text-[#344054]">
                  <strong>Eligibility:</strong> {program.eligibility}
                </div>
              )}
              {program.pricingNote && (
                <p className="text-xs text-[#667085]">{program.pricingNote}</p>
              )}
            </div>

            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-[#F5F7FA] border border-[#E4E8F0] space-y-3">
                <h3 className="text-base font-bold text-[#101828]">Skills Covered</h3>
                <ul className="space-y-2">
                  {program.skills.map((s) => (
                    <li key={s} className="flex items-start gap-2.5 text-sm text-[#344054]">
                      <CheckCircle2 className="h-4 w-4 text-[#C99A2E] shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {program.outcomes.length > 0 && (
                <div className="p-6 rounded-2xl bg-white border border-[#E4E8F0] space-y-3">
                  <h3 className="text-base font-bold text-[#101828]">Practical Outcomes</h3>
                  <ul className="space-y-2">
                    {program.outcomes.map((o) => (
                      <li key={o} className="flex items-start gap-2.5 text-sm text-[#344054]">
                        <CheckCircle2 className="h-4 w-4 text-[#3B6BFF] shrink-0 mt-0.5" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function LiveProgramDetail({ slug }: { slug: string }) {
  const remote = useQuery(api.cmsDomain.getProgramBySlug, {
    slug,
    includeDrafts: false,
  });
  const program = remote ?? DEFAULT_PROGRAMS.find((p) => p.slug === slug);

  if (!program) {
    return (
      <main className="min-h-screen pt-32 pb-20 px-4 text-center">
        <h1 className="text-2xl font-bold">Program not found</h1>
        <Link to="/programs" className="text-sm text-[#C99A2E] underline mt-3 inline-block">
          Return to all programs
        </Link>
      </main>
    );
  }
  return <ProgramDetailView program={program} />;
}

export default function ProgramDetail() {
  const { slug = "" } = useParams();
  const fallback = DEFAULT_PROGRAMS.find((p) => p.slug === slug);
  return (
    <CmsErrorBoundary
      fallback={
        fallback ? (
          <ProgramDetailView program={fallback} />
        ) : (
          <main className="min-h-screen pt-32 pb-20 px-4 text-center">
            <h1 className="text-2xl font-bold">Program not found</h1>
            <Link to="/programs" className="text-sm text-[#C99A2E] underline mt-3 inline-block">
              Return to all programs
            </Link>
          </main>
        )
      }
    >
      <LiveProgramDetail slug={slug} />
    </CmsErrorBoundary>
  );
}
