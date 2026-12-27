import { Link, useParams } from "react-router";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { DEFAULT_PRODUCTS, ProductRecord } from "../lib/defaultCmsData";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { ImageSlider } from "../components/shared/ImageSlider";
import { VideoPlayer } from "../components/shared/VideoPlayer";
import { Model3DViewer } from "../components/shared/Model3DViewer";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";
import { getProductWorkflowSteps } from "../lib/productWorkflows";
import { ScrollProgressBar, ScrollReveal } from "../components/shared/ScrollMotion";

function OptionalMediaSection({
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

  if (!video && !model) return null;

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

function ProductDetailView({ product }: { product: ProductRecord }) {
  const allMedia = [
    ...(product.coverImage ? [product.coverImage] : []),
    ...product.screenshots,
  ].filter(Boolean);
  const workflowSteps = getProductWorkflowSteps(product.slug, product.features);

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <ScrollProgressBar />
      <SeoHead
        route={`/products/${product.slug}`}
        title={product.seoTitle || `${product.name} | Aibility Products`}
        description={product.seoDescription || product.shortValueProp}
      />

      <section className="bg-[#101828] text-white pt-32 pb-18 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
          </Link>

          <div className="space-y-4">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[#C99A2E]">
              {product.category}
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
              {product.name}
            </h1>
            <p className="text-lg text-slate-300 max-w-2xl leading-relaxed">
              {product.shortValueProp}
            </p>
          </div>

          {product.demoVerified && product.demoUrl && (
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={product.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C99A2E] text-[#101828] text-sm font-semibold hover:bg-[#D8AA3F]"
              >
                <span>Open Verified Demo</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {allMedia.length > 0 && (
            <ImageSlider
              images={allMedia}
              altPrefix={product.name}
              className="aspect-[16/9] border border-[#E4E8F0]"
            />
          )}

          {(product.videoAssetId || product.model3dAssetId) && (
            <CmsErrorBoundary fallback={null}>
              <OptionalMediaSection
                videoAssetId={product.videoAssetId}
                model3dAssetId={product.model3dAssetId}
              />
            </CmsErrorBoundary>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <ScrollReveal className="lg:col-span-7 space-y-6">
              <h2 className="text-2xl font-bold text-[#101828]">Overview & Workflow</h2>
              <p className="text-base text-[#344054] leading-relaxed whitespace-pre-line">
                {product.fullDescription}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                {workflowSteps.map((st) => (
                  <div
                    key={st.code}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E4E8F0] hover:border-[#C99A2E]/60 transition-colors"
                  >
                    <span className="text-xs font-mono font-bold text-[#C99A2E]">
                      STEP {st.code}
                    </span>
                    <div className="text-sm font-bold text-[#101828] mt-1">{st.label}</div>
                    <p className="text-xs text-[#475467] mt-1 leading-relaxed">{st.detail}</p>
                  </div>
                ))}
              </div>

              {product.benefits.length > 0 && (
                <div className="pt-4 space-y-3">
                  <h3 className="text-lg font-bold text-[#101828]">Key Benefits</h3>
                  <ul className="space-y-2.5">
                    {product.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm text-[#344054]">
                        <CheckCircle2 className="h-4 w-4 text-[#C99A2E] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </ScrollReveal>

            <ScrollReveal delay={0.1} className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-2xl bg-[#F5F7FA] border border-[#E4E8F0] space-y-4">
                <h3 className="text-base font-bold text-[#101828]">Capabilities & Features</h3>
                <ul className="space-y-2.5 text-sm text-[#344054]">
                  {product.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C99A2E] mt-2 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                {product.techHighlights.length > 0 && (
                  <div className="pt-4 border-t border-[#E4E8F0]">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#667085] mb-2.5">
                      Architecture Highlights
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {product.techHighlights.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 rounded-md bg-white border border-[#E4E8F0] text-xs font-medium text-[#101828]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </main>
  );
}

function LiveProductDetail({ slug }: { slug: string }) {
  const remote = useQuery(api.cmsDomain.getProductBySlug, {
    slug,
    includeDrafts: false,
  });
  const product =
    remote ?? DEFAULT_PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    return (
      <main className="min-h-screen pt-32 pb-20 px-4 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <Link to="/products" className="text-sm text-[#C99A2E] underline mt-3 inline-block">
          Return to all products
        </Link>
      </main>
    );
  }
  return <ProductDetailView product={product} />;
}

export default function ProductDetail() {
  const { slug = "" } = useParams();
  const fallback = DEFAULT_PRODUCTS.find((p) => p.slug === slug);
  return (
    <CmsErrorBoundary
      fallback={
        fallback ? (
          <ProductDetailView product={fallback} />
        ) : (
          <main className="min-h-screen pt-32 pb-20 px-4 text-center">
            <h1 className="text-2xl font-bold">Product not found</h1>
            <Link to="/products" className="text-sm text-[#C99A2E] underline mt-3 inline-block">
              Return to all products
            </Link>
          </main>
        )
      }
    >
      <LiveProductDetail slug={slug} />
    </CmsErrorBoundary>
  );
}
