import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ImageSliderProps {
  images?: string[];
  src?: string;
  alt?: string;
  altPrefix?: string;
  className?: string;
}

export function ImageSlider({
  images,
  src,
  alt,
  altPrefix = "Slide",
  className = "",
}: ImageSliderProps) {
  const rawList = images && images.length > 0 ? images : src ? src.split(",") : [];
  const validImages = rawList.map((s) => s.trim()).filter(Boolean);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (validImages.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % validImages.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [validImages.length]);

  if (validImages.length === 0) return null;

  const safeIndex = index % validImages.length;

  return (
    <div className={`relative overflow-hidden rounded-xl bg-[#0F1624] ${className}`}>
      <img
        src={validImages[safeIndex]}
        alt={alt || `${altPrefix} ${safeIndex + 1}`}
        loading="lazy"
        className="w-full h-full object-cover transition-opacity duration-500"
      />
      {validImages.length > 1 && (
        <>
          <button
            type="button"
            onClick={() =>
              setIndex((prev) => (prev - 1 + validImages.length) % validImages.length)
            }
            className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/75 transition-colors"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % validImages.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/75 transition-colors"
            aria-label="Next image"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {validImages.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === safeIndex ? "w-5 bg-[#C99A2E]" : "w-1.5 bg-white/50"
                }`}
                aria-label={`View slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
