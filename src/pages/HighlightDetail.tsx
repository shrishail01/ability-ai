import { Link, useParams } from "react-router";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { ArrowLeft, Calendar, MapPin, Share2 } from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { ImageSlider } from "../components/shared/ImageSlider";
import { VideoPlayer } from "../components/shared/VideoPlayer";
import { Model3DViewer } from "../components/shared/Model3DViewer";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";
import { toast } from "sonner";

function HighlightMedia({
  videoAssetId,
  model3dAssetId,
}: {
  videoAssetId?: string;
  model3dAssetId?: string;
}) {
  const video = useQuery(
    api.cmsMedia.getVideoAsset,
    videoAssetId ? { id: videoAssetId } : "skip",
  );
  const model = useQuery(
    api.cmsMedia.getModel3DAsset,
    model3dAssetId ? { id: model3dAssetId } : "skip",
  );

  return (
    <div className="space-y-8">
      {video && video.status === "published" && (
        <VideoPlayer
          title={video.title}
          description={video.description}
          sourceType={video.sourceType}
          videoUrl={video.resolvedVideoUrl}
          thumbnailUrl={video.resolvedThumbnailUrl}
          captionsUrl={video.captionsUrl}
          autoplayMuted={video.autoplayMuted}
          loop={video.loop}
          controls={video.controls}
        />
      )}
      {model && model.status === "published" && (
        <Model3DViewer
          title={model.title}
          description={model.description}
          sourceType={model.sourceType}
          modelUrl={model.resolvedModelUrl}
          embedUrl={model.embedUrl}
          posterImage={model.resolvedPosterUrl}
          autoRotate={model.autoRotate}
          enableZoom={model.enableZoom}
          allowFullscreen={model.allowFullscreen}
          displaySize={model.displaySize}
          fallbackText={model.fallbackText}
        />
      )}
    </div>
  );
}

function LiveHighlightDetail({ slug }: { slug: string }) {
  const item = useQuery(api.cmsDomain.getHighlightBySlug, {
    slug,
    includeDrafts: false,
  });

  if (item === undefined) {
    return (
      <main className="min-h-screen pt-32 pb-20 px-4 text-center text-sm text-[#667085]">
        Loading story...
      </main>
    );
  }

  if (!item) {
    return (
      <main className="min-h-screen pt-32 pb-20 px-4 text-center space-y-3">
        <h1 className="text-2xl font-bold text-[#101828]">Highlight not found</h1>
        <Link to="/highlights" className="text-sm text-[#C99A2E] underline">
          Return to Aibility Highlights
        </Link>
      </main>
    );
  }

  const gallery = [
    ...(item.coverImage ? [item.coverImage] : []),
    ...item.gallery,
  ].filter(Boolean);

  const shareStory = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Shareable link copied to clipboard");
    } catch {
      toast.info(window.location.href);
    }
  };

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <SeoHead
        route={`/highlights/${item.slug}`}
        title={item.seoTitle || `${item.title} | Aibility Highlights`}
        description={item.seoDescription || item.summary}
      />

      <section className="bg-[#101828] text-white pt-32 pb-16 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <Link
            to="/highlights"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Highlights
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#C99A2E] font-semibold uppercase tracking-[0.14em]">
            <span>{item.category}</span>
            <span>·</span>
            <span>{item.monthSlug}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            {item.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs text-slate-300">
            <div className="flex items-center gap-4">
              {item.eventDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#C99A2E]" /> {item.eventDate}
                </span>
              )}
              {item.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#C99A2E]" /> {item.location}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={shareStory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/10 text-white"
            >
              <Share2 className="h-3.5 w-3.5" /> Copy Link
            </button>
          </div>
        </div>
      </section>

      <article className="py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {gallery.length > 0 && (
            <ImageSlider
              images={gallery}
              altPrefix={item.title}
              className="aspect-video border border-[#E4E8F0]"
            />
          )}

          <p className="text-lg font-medium text-[#1D2939] leading-relaxed">
            {item.summary}
          </p>

          <div className="text-base text-[#344054] leading-relaxed whitespace-pre-line">
            {item.fullStory}
          </div>

          {item.gallery.length > 1 && (
            <div className="space-y-4 pt-4 border-t border-[#E4E8F0]">
              <h2 className="text-lg font-bold text-[#101828]">
                Event Gallery ({item.gallery.length} Photos)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {item.gallery.map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="rounded-xl overflow-hidden border border-[#E4E8F0] bg-[#F8FAFC] aspect-video"
                  >
                    <img
                      src={imgUrl}
                      alt={`${item.title} photo ${idx + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {(item.videoAssetId || item.model3dAssetId) && (
            <HighlightMedia
              videoAssetId={item.videoAssetId}
              model3dAssetId={item.model3dAssetId}
            />
          )}
        </div>
      </article>
    </main>
  );
}

export default function HighlightDetail() {
  const { slug = "" } = useParams();
  return (
    <CmsErrorBoundary
      fallback={
        <main className="min-h-screen pt-32 pb-20 px-4 text-center">
          <h1 className="text-2xl font-bold">Highlight unavailable</h1>
          <Link to="/highlights" className="text-sm text-[#C99A2E] underline">
            Return to Highlights
          </Link>
        </main>
      }
    >
      <LiveHighlightDetail slug={slug} />
    </CmsErrorBoundary>
  );
}
