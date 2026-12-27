import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import {
  ArrowRight,
  Calendar,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";
import { ScrollProgressBar, ScrollReveal } from "../components/shared/ScrollMotion";
import { InteractiveCard } from "../components/shared/InteractiveCard";

interface MonthRow {
  monthSlug: string;
  monthName: string;
  year: number;
  summary: string;
  coverImage?: string;
  featured: boolean;
}

interface HighlightRow {
  slug: string;
  monthSlug: string;
  title: string;
  summary: string;
  category: string;
  eventDate?: string;
  location?: string;
  coverImage?: string;
  featured: boolean;
}

function HighlightsView({
  months,
  highlights,
}: {
  months: MonthRow[];
  highlights: HighlightRow[];
}) {
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [search, setSearch] = useState("");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(highlights.map((h) => h.category)))],
    [highlights],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return highlights.filter((item) => {
      const matchMonth = selectedMonth === "all" || item.monthSlug === selectedMonth;
      const matchCat =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchMonth && matchCat && matchQuery;
    });
  }, [highlights, search, selectedCategory, selectedMonth]);

  const featuredStory = highlights.find((h) => h.featured) || highlights[0];

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <ScrollProgressBar />
      <SeoHead
        route="/highlights"
        title="Aibility Highlights | Monthly Achievements & Innovation Journal"
        description="Explore Aibility's dynamic monthly archive of product milestones, college workshops, hackathons, community moments, and student achievements."
      />

      <section className="bg-[#101828] text-white pt-32 pb-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15">
            <Sparkles className="h-3.5 w-3.5 text-[#C99A2E]" />
            <span className="eyebrow-label text-[#FDE68A]">
              Monthly Innovation Journal
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl">
            Aibility Highlights.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            A transparent monthly chronicle of verified milestones across products, training cohorts, campus sessions, hackathons, and community builds.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Dynamic Filter Controls */}
          <div className="bg-white rounded-2xl border border-[#E4E8F0] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedMonth("all")}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    selectedMonth === "all"
                      ? "bg-[#101828] text-white"
                      : "bg-[#F5F7FA] text-[#475467] hover:text-[#101828]"
                  }`}
                >
                  All Months
                </button>
                {months.map((m) => (
                  <button
                    key={m.monthSlug}
                    type="button"
                    onClick={() => setSelectedMonth(m.monthSlug)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      selectedMonth === m.monthSlug
                        ? "bg-[#101828] text-white"
                        : "bg-[#F5F7FA] text-[#475467] hover:text-[#101828]"
                    }`}
                  >
                    {m.monthName} {m.year}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="h-4 w-4 text-[#667085] absolute left-3 top-3" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search milestones..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E4E8F0] text-sm focus:outline-none focus:border-[#C99A2E]"
                />
              </div>
            </div>

            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E4E8F0]">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      selectedCategory === cat
                        ? "bg-[#C99A2E]/15 border-[#C99A2E] text-[#101828]"
                        : "bg-white border-[#E4E8F0] text-[#667085] hover:text-[#101828]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {highlights.length === 0 ? (
            <div className="rounded-2xl bg-white border border-dashed border-[#CBD5E1] p-10 sm:p-14 text-center space-y-4">
              <Sparkles className="h-8 w-8 text-[#C99A2E] mx-auto" />
              <h2 className="text-2xl font-bold text-[#101828]">
                Monthly Archive Ready for Verified Stories
              </h2>
              <p className="text-sm text-[#475467] max-w-xl mx-auto leading-relaxed">
                No monthly highlights are published yet. All months, categories, photos, videos, and 3D showcases in this journal are generated directly from the Admin Highlights Manager—never hardcoded.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link
                  to="/admin/highlights"
                  className="px-5 py-2.5 rounded-lg bg-[#101828] text-white text-sm font-semibold hover:bg-[#17243A]"
                >
                  Manage Highlights in Admin
                </Link>
                <Link
                  to="/community"
                  className="px-5 py-2.5 rounded-lg border border-[#CBD5E1] text-[#101828] text-sm font-semibold hover:bg-[#F5F7FA]"
                >
                  Explore Community
                </Link>
              </div>
            </div>
          ) : (
            <>
              {featuredStory && selectedMonth === "all" && !search && (
                <Link
                  to={`/highlights/${featuredStory.slug}`}
                  className="block rounded-2xl bg-[#101828] text-white overflow-hidden border border-white/10 hover:border-[#C99A2E]/60 transition-colors"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {featuredStory.coverImage && (
                      <div className="lg:col-span-6 aspect-video lg:aspect-auto">
                        <img
                          src={featuredStory.coverImage}
                          alt={featuredStory.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div
                      className={`p-8 sm:p-10 space-y-4 ${
                        featuredStory.coverImage ? "lg:col-span-6" : "lg:col-span-12"
                      }`}
                    >
                      <span className="inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[#C99A2E]">
                        Featured Highlight · {featuredStory.category}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold">
                        {featuredStory.title}
                      </h2>
                      <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                        {featuredStory.summary}
                      </p>
                      <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#C99A2E] pt-2">
                        <span>Read Full Story</span>
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((item, idx) => (
                  <ScrollReveal key={item.slug} delay={idx * 0.05}>
                    <InteractiveCard
                      spotlightColor="rgba(201, 154, 46, 0.12)"
                      className="rounded-2xl bg-white border border-[#E4E8F0] hover:border-[#C99A2E]/70 hover:shadow-lg h-full group"
                    >
                      <Link
                        to={`/highlights/${item.slug}`}
                        className="flex flex-col justify-between h-full"
                      >
                    <div>
                      {item.coverImage && (
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          loading="lazy"
                          className="w-full aspect-video object-cover border-b border-[#E4E8F0]"
                        />
                      )}
                      <div className="p-6 space-y-2.5">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                          {item.category} · {item.monthSlug}
                        </span>
                        <h3 className="text-lg font-bold text-[#101828]">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#475467] leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 py-4 border-t border-[#E4E8F0] flex items-center justify-between text-xs text-[#667085]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {item.eventDate || item.monthSlug}
                      </span>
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
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function LiveHighlightsPage() {
  const months = useQuery(api.cmsDomain.listHighlightMonths, { includeDrafts: false }) ?? [];
  const highlights = useQuery(api.cmsDomain.listHighlights, { includeDrafts: false }) ?? [];
  return <HighlightsView months={months} highlights={highlights} />;
}

export default function Highlights() {
  return (
    <CmsErrorBoundary fallback={<HighlightsView months={[]} highlights={[]} />}>
      <LiveHighlightsPage />
    </CmsErrorBoundary>
  );
}
