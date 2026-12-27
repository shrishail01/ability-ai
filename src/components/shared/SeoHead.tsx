import { useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { CmsErrorBoundary } from "./CmsErrorBoundary";

interface SeoHeadProps {
  route: string;
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  noIndex?: boolean;
}

function LiveSeoUpdater(props: SeoHeadProps) {
  const seoRow = useQuery(api.cmsBuilder.getSeoByRoute, { route: props.route });

  useEffect(() => {
    const finalTitle =
      seoRow?.pageTitle ||
      props.title ||
      "Aibility — Believe. Build. Belong.";
    const finalDescription =
      seoRow?.metaDescription ||
      props.description ||
      "Practical AI education, in-house AI products, college initiatives, and builder community by Aibility.";

    document.title = finalTitle;

    const setMeta = (selector: string, attr: "name" | "property", key: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    setMeta('meta[name="description"]', "name", "description", finalDescription);
    if (seoRow?.keywords || props.keywords) {
      setMeta(
        'meta[name="keywords"]',
        "name",
        "keywords",
        seoRow?.keywords || props.keywords || "",
      );
    }
    setMeta('meta[property="og:title"]', "property", "og:title", seoRow?.ogTitle || finalTitle);
    setMeta(
      'meta[property="og:description"]',
      "property",
      "og:description",
      seoRow?.ogDescription || finalDescription,
    );
    const ogImg = seoRow?.ogImage || props.ogImage || "https://aibility.co.in/og-image.png";
    setMeta('meta[property="og:image"]', "property", "og:image", ogImg);

    const robots = seoRow?.noIndex || props.noIndex ? "noindex, nofollow" : "index, follow";
    setMeta('meta[name="robots"]', "name", "robots", robots);

    const canonicalHref = seoRow?.canonicalUrl || `https://aibility.co.in${props.route === "/" ? "/" : props.route}`;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalHref;
  }, [props.description, props.keywords, props.noIndex, props.ogImage, props.route, props.title, seoRow]);

  return null;
}

export function SeoHead(props: SeoHeadProps) {
  return (
    <CmsErrorBoundary fallback={null}>
      <LiveSeoUpdater {...props} />
    </CmsErrorBoundary>
  );
}
