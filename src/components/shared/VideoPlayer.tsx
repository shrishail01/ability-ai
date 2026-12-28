import { useState } from "react";
import { Play, AlertCircle } from "lucide-react";

export interface VideoAssetViewProps {
  title: string;
  description?: string;
  sourceType: "upload" | "youtube" | "vimeo" | "external";
  videoUrl: string;
  thumbnailUrl?: string;
  captionsUrl?: string;
  autoplayMuted?: boolean;
  loop?: boolean;
  controls?: boolean;
  className?: string;
}

function extractYouTubeEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    let id = "";
    if (u.hostname.includes("youtu.be")) {
      id = u.pathname.replace("/", "");
    } else if (u.hostname.includes("youtube.com")) {
      id =
        u.searchParams.get("v") ||
        u.pathname.split("/embed/")[1] ||
        u.pathname.split("/shorts/")[1] ||
        u.pathname.split("/live/")[1] ||
        "";
    }
    id = id.split("&")[0].split("?")[0].split("/")[0];
    if (!id) return null;
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1`;
  } catch {
    return null;
  }
}

function extractVimeoEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    if (!u.hostname.includes("vimeo.com")) return null;
    const segments = u.pathname.split("/").filter(Boolean);
    const id = segments[segments.length - 1];
    if (!id || !/^\d+$/.test(id)) return null;
    return `https://player.vimeo.com/video/${id}?dnt=1`;
  } catch {
    return null;
  }
}

export function VideoPlayer({
  title,
  description,
  sourceType,
  videoUrl,
  thumbnailUrl,
  captionsUrl,
  autoplayMuted = false,
  loop = false,
  controls = true,
  className = "",
}: VideoAssetViewProps) {
  const [activated, setActivated] = useState(sourceType === "upload");
  const [hasError, setHasError] = useState(false);

  if (!videoUrl) {
    return (
      <div className={`rounded-xl border border-dashed border-[#CBD5E1] p-6 text-center text-sm text-[#667085] ${className}`}>
        Video source pending upload in Admin Media Manager.
      </div>
    );
  }

  const embedUrl =
    sourceType === "youtube"
      ? extractYouTubeEmbed(videoUrl)
      : sourceType === "vimeo"
        ? extractVimeoEmbed(videoUrl)
        : null;

  return (
    <div className={`rounded-xl overflow-hidden border border-black/10 bg-[#0F1624] text-white ${className}`}>
      <div className="relative aspect-video w-full bg-[#0B111E]">
        {hasError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center gap-2 text-slate-300">
            <AlertCircle className="h-6 w-6 text-amber-400" />
            <p className="text-sm font-medium">Unable to load this video right now.</p>
            <a
              href={videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs underline text-[#C99A2E]"
            >
              Open source link
            </a>
          </div>
        ) : (sourceType === "youtube" || sourceType === "vimeo") && embedUrl ? (
          !activated ? (
            <button
              type="button"
              onClick={() => setActivated(true)}
              className="group relative w-full h-full flex items-center justify-center"
              aria-label={`Play ${title}`}
            >
              {thumbnailUrl ? (
                <img
                  src={thumbnailUrl}
                  alt={title}
                  loading="lazy"
                  className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#17243A] to-[#0B111E]" />
              )}
              <span className="absolute h-16 w-16 rounded-full bg-[#C99A2E] text-[#101828] flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform">
                <Play className="h-7 w-7 fill-current ml-0.5" />
              </span>
            </button>
          ) : (
            <iframe
              src={embedUrl}
              title={title}
              className="w-full h-full border-0"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )
        ) : (
          <video
            src={videoUrl}
            poster={thumbnailUrl || undefined}
            controls={controls}
            muted={autoplayMuted}
            autoPlay={autoplayMuted}
            loop={loop}
            playsInline
            preload="metadata"
            onError={() => setHasError(true)}
            className="w-full h-full object-contain bg-black"
          >
            {captionsUrl && (
              <track kind="captions" src={captionsUrl} label="English captions" default />
            )}
          </video>
        )}
      </div>

      {(title || description) && (
        <div className="p-4 border-t border-white/10">
          <h4 className="text-sm font-semibold text-white">{title}</h4>
          {description && <p className="text-xs text-slate-400 mt-1">{description}</p>}
        </div>
      )}
    </div>
  );
}
