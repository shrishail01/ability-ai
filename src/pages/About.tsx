import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { DEFAULT_LEADERSHIP } from "../lib/defaultCmsData";
import { LeadershipSummary } from "../components/home/HomeSections";
import { ArrowRight, ArrowUpRight, Compass, MapPin, ShieldCheck } from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";
import { useCmsRuntime } from "../components/shared/DesignSystemProvider";
import { InteractiveCard } from "../components/shared/InteractiveCard";
import { ScrollProgressBar, ScrollReveal } from "../components/shared/ScrollMotion";

function AboutView({
  leaders,
}: {
  leaders: LeadershipSummary[];
}) {
  const { siteSettings, footer } = useCmsRuntime();
  const udyam = (footer.registrationNumber || siteSettings.udyam_number || "").trim();

  return (
    <main className="min-h-screen bg-white text-[#101828] overflow-x-clip">
      <ScrollProgressBar />
      <SeoHead
        route="/about"
        title="About Aibility | Believe. Build. Belong."
        description="Learn about Aibility's mission, Believe. Build. Belong. philosophy, Vijayapura & Pune regional roots, practical AI education, and leadership."
      />

      <section className="bg-[#101828] text-white pt-32 pb-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15">
            <Compass className="h-3.5 w-3.5 text-[#C99A2E]" />
            <span className="eyebrow-label text-[#FDE68A]">About Aibility</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl">
            Believe. Build. Belong.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed">
            {siteSettings.about_story ||
              "Aibility is an AI-focused innovation organisation across Vijayapura and Pune dedicated to practical AI education, in-house AI products, campus collaborations, and a grounded student builder community."}
          </p>
        </div>
      </section>

      {/* Three Pillars + Regional Anchor */}
      <section className="py-16 sm:py-20 bg-[#F5F7FA] border-b border-[#E4E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <p className="eyebrow-label text-[#C99A2E]">Our Direction</p>
            <h2 className="text-3xl font-extrabold text-[#101828]">
              Turning Curiosity into Capability Across Campuses & Communities.
            </h2>
            <p className="text-base text-[#344054] leading-relaxed">
              Rather than treating technology education as passive slides or surface-level buzzwords, Aibility brings two disciplines together under one roof: building real in-house AI software (Ascend, GuruShakti, ClinicDoot, TapBill, AI Calling Agent, and AI Automations) and mentoring students through applied programs.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#101828] text-white text-sm font-semibold hover:bg-[#17243A]"
              >
                Explore Products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/programs"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#CBD5E1] bg-white text-[#101828] text-sm font-semibold hover:bg-[#F8FAFC]"
              >
                Explore Programs
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl bg-white border border-[#E4E8F0] space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                <MapPin className="h-4 w-4" /> Regional Presence
              </div>
              <h3 className="text-lg font-bold text-[#101828]">
                Vijayapura & Pune Operations
              </h3>
              <p className="text-sm text-[#475467] leading-relaxed">
                {siteSettings.office_address || "Vijayapura, Karnataka & Pune, Maharashtra, India"}
              </p>
            </div>

            {udyam && (
              <div className="p-6 rounded-2xl bg-white border border-[#E4E8F0] space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                  <ShieldCheck className="h-4 w-4" /> Official Registration
                </div>
                <p className="text-sm font-semibold text-[#101828]">
                  Udyam / MSME: {udyam}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="eyebrow-label text-[#C99A2E]">Leadership</p>
            <h2 className="text-3xl font-extrabold text-[#101828]">
              People Leading Aibility
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {leaders.map((leader, idx) => (
              <ScrollReveal key={leader.name} delay={idx * 0.08}>
                <InteractiveCard
                  spotlightColor="rgba(201, 154, 46, 0.14)"
                  className="p-7 rounded-2xl border border-[#E4E8F0] hover:border-[#C99A2E]/70 bg-[#F8FAFC] hover:bg-white hover:shadow-lg h-full group"
                >
                  <div className="flex flex-col sm:flex-row items-start gap-6">
                {leader.photoUrl ? (
                  <img
                    src={leader.photoUrl}
                    alt={leader.name}
                    loading="lazy"
                    className="h-24 w-24 rounded-xl object-cover border border-[#E4E8F0] shrink-0"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-xl bg-[#101828] text-[#C99A2E] flex items-center justify-center font-bold text-2xl shrink-0">
                    {leader.name
                      .split(" ")
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                )}
                <div className="space-y-2 min-w-0">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                    {leader.role}
                  </span>
                  <h3 className="text-xl font-bold text-[#101828]">{leader.name}</h3>
                  {leader.credentials && (
                    <p className="text-xs text-[#667085]">{leader.credentials}</p>
                  )}
                  <p className="text-sm text-[#475467] leading-relaxed">{leader.bio}</p>
                  {leader.linkedinUrl && (
                    <a
                      href={leader.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#101828] hover:text-[#C99A2E]"
                    >
                      LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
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
    </main>
  );
}

function LiveAboutPage() {
  const remote = useQuery(api.cmsDomain.listLeadershipProfiles, {
    includeUnverified: false,
  });
  return (
    <AboutView
      leaders={remote && remote.length > 0 ? remote : DEFAULT_LEADERSHIP}
    />
  );
}

export default function About() {
  return (
    <CmsErrorBoundary fallback={<AboutView leaders={DEFAULT_LEADERSHIP} />}>
      <LiveAboutPage />
    </CmsErrorBoundary>
  );
}
