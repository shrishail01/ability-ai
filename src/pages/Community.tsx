import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import {
  CommunityItemRecord,
  DEFAULT_COMMUNITY_ITEMS,
} from "../lib/defaultCmsData";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Instagram,
  MapPin,
  MessageCircle,
  Users,
} from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { VideoPlayer } from "../components/shared/VideoPlayer";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";
import { useCmsRuntime } from "../components/shared/DesignSystemProvider";
import { InteractiveCard } from "../components/shared/InteractiveCard";
import { ScrollProgressBar, ScrollReveal } from "../components/shared/ScrollMotion";

function CommunityContent({
  items,
  videos,
}: {
  items: CommunityItemRecord[];
  videos: Array<{
    _id: string;
    title: string;
    description?: string;
    sourceType: "upload" | "youtube" | "vimeo" | "external";
    resolvedVideoUrl: string;
    resolvedThumbnailUrl?: string;
    captionsUrl?: string;
    autoplayMuted: boolean;
    loop: boolean;
    controls: boolean;
  }>;
}) {
  const { footer, siteSettings } = useCmsRuntime();
  const whatsappHref = footer.whatsappUrl.startsWith("http")
    ? footer.whatsappUrl
    : "/contact?type=Student&topic=WhatsApp+Community";
  const instagramUrl =
    siteSettings.social_instagram || "https://instagram.com/aibility.ai";

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <ScrollProgressBar />
      <SeoHead
        route="/community"
        title="Community & Media | Aibility — WhatsApp Network, @aibility.ai & Vijayapura Events"
        description="Join Aibility's student builder community on WhatsApp, follow @aibility.ai on Instagram, and explore Vijayapura workshops, events, and community videos."
      />

      {/* Hero */}
      <section className="bg-[#101828] text-white pt-32 pb-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15">
            <Users className="h-3.5 w-3.5 text-[#C99A2E]" />
            <span className="eyebrow-label text-[#FDE68A]">Community & Media</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl">
            Where Curious Builders Belong and Grow Together.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Connect through our WhatsApp student community, Vijayapura gatherings, student build spotlights, and @aibility.ai updates.
          </p>
        </div>
      </section>

      {/* Primary Channels: WhatsApp + Instagram */}
      <section id="whatsapp" className="py-16 bg-[#F5F7FA] border-b border-[#E4E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-7 sm:p-8 rounded-2xl bg-[#101828] text-white border border-white/10 space-y-4">
            <MessageCircle className="h-7 w-7 text-[#C99A2E]" />
            <h2 className="text-2xl font-bold">Aibility WhatsApp Community</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Get direct notifications on upcoming cohorts, hackathon sprints, campus sessions, and open builder calls across Vijayapura & Pune.
            </p>
            {whatsappHref.startsWith("http") ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C99A2E] text-[#101828] text-sm font-semibold hover:bg-[#D8AA3F]"
              >
                <span>Join WhatsApp Community</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : (
              <Link
                to={whatsappHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C99A2E] text-[#101828] text-sm font-semibold hover:bg-[#D8AA3F]"
              >
                <span>Request WhatsApp Community Link</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          <div className="p-7 sm:p-8 rounded-2xl bg-white border border-[#E4E8F0] space-y-4">
            <Instagram className="h-7 w-7 text-[#C99A2E]" />
            <h2 className="text-2xl font-bold text-[#101828]">Instagram · @aibility.ai</h2>
            <p className="text-sm text-[#475467] leading-relaxed">
              Follow behind-the-scenes snapshots from campus AI sessions, hackathon build nights, product updates, and student stories.
            </p>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#101828] text-white text-sm font-semibold hover:bg-[#17243A]"
            >
              <span>Follow @aibility.ai</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Activities & Vijayapura Events */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#E4E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="eyebrow-label text-[#C99A2E]">Activities & Gatherings</p>
            <h2 className="text-3xl font-extrabold">Community Highlights & Upcoming Moments</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {items
              .filter((i) => i.status === "published")
              .map((item, idx) => (
                <ScrollReveal key={`${item.title}-${idx}`} delay={idx * 0.06}>
                  <InteractiveCard
                    spotlightColor="rgba(59, 107, 255, 0.12)"
                    className="rounded-2xl border border-[#E4E8F0] hover:border-[#C99A2E]/70 bg-[#F8FAFC] hover:bg-white hover:shadow-lg h-full group"
                  >
                    <article className="flex flex-col justify-between h-full">
                  <div>
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                        className="w-full aspect-video object-cover border-b border-[#E4E8F0]"
                      />
                    )}
                    <div className="p-6 space-y-3">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                        {item.category.replace("_", " ")}
                      </span>
                      <h3 className="text-lg font-bold text-[#101828]">{item.title}</h3>
                      <p className="text-sm text-[#475467] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-[#E4E8F0] flex items-center justify-between gap-2 text-xs text-[#667085]">
                    <div className="flex items-center gap-3">
                      {item.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {item.location}
                        </span>
                      )}
                      {item.eventDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" /> {item.eventDate}
                        </span>
                      )}
                    </div>
                    {item.externalUrl && (
                      item.externalUrl.startsWith("http") ? (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#101828] hover:text-[#C99A2E]"
                        >
                          {item.ctaLabel || "Open"} →
                        </a>
                      ) : (
                        <Link
                          to={item.externalUrl}
                          className="font-semibold text-[#101828] hover:text-[#C99A2E]"
                        >
                          {item.ctaLabel || "View"} →
                        </Link>
                      )
                    )}
                  </div>
                    </article>
                  </InteractiveCard>
                </ScrollReveal>
              ))}
          </div>
        </div>
      </section>

      {/* Videos Showcase */}
      {videos.length > 0 && (
        <section className="py-16 sm:py-20 bg-[#F5F7FA]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="space-y-2">
              <p className="eyebrow-label text-[#C99A2E]">Featured Media</p>
              <h2 className="text-3xl font-extrabold">Community & Event Videos</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {videos.map((v) => (
                <VideoPlayer
                  key={v._id}
                  title={v.title}
                  description={v.description}
                  sourceType={v.sourceType}
                  videoUrl={v.resolvedVideoUrl}
                  thumbnailUrl={v.resolvedThumbnailUrl}
                  captionsUrl={v.captionsUrl}
                  autoplayMuted={v.autoplayMuted}
                  loop={v.loop}
                  controls={v.controls}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

function LiveCommunityPage() {
  const items = useQuery(api.cmsDomain.listCommunityItems, { includeDrafts: false });
  const videos = useQuery(api.cmsMedia.listVideoAssets, { includeDrafts: false }) ?? [];

  return (
    <CommunityContent
      items={items && items.length > 0 ? items : DEFAULT_COMMUNITY_ITEMS}
      videos={videos}
    />
  );
}

export default function Community() {
  return (
    <CmsErrorBoundary
      fallback={<CommunityContent items={DEFAULT_COMMUNITY_ITEMS} videos={[]} />}
    >
      <LiveCommunityPage />
    </CmsErrorBoundary>
  );
}
