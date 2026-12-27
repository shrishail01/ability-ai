import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { DEFAULT_PRODUCTS, ProductRecord } from "../lib/defaultCmsData";
import { ArrowRight, ArrowUpRight, CheckCircle2, Layers } from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";
import { InteractiveCard } from "../components/shared/InteractiveCard";
import { ScrollProgressBar, ScrollReveal } from "../components/shared/ScrollMotion";

function ProductsContent({ items }: { items: ProductRecord[] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const published = items.filter((p) => p.status === "published");
  const categories = ["All", ...Array.from(new Set(published.map((p) => p.category)))];
  const visible =
    selectedCategory === "All"
      ? published
      : published.filter((p) => p.category === selectedCategory);

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <ScrollProgressBar />
      <SeoHead
        route="/products"
        title="Products | Aibility — Ascend, GuruShakti, ClinicDoot, TapBill & AI Systems"
        description="Discover in-house AI software and workflow products built by Aibility: Ascend, GuruShakti, ClinicDoot, TapBill, AI Calling Agent, and AI Automations."
      />

      {/* Header */}
      <section className="bg-[#101828] text-white pt-32 pb-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15">
            <Layers className="h-3.5 w-3.5 text-[#C99A2E]" />
            <span className="eyebrow-label text-[#FDE68A]">In-House Product Suite</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl">
            In-House AI Products Built for Real Workflows.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            From classroom enablement and student skill progression to clinic coordination, fast retail billing, and automated voice operations.
          </p>
        </div>
      </section>

      {/* Filter Bar + Grid */}
      <section className="py-16 sm:py-20 bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                  selectedCategory === cat
                    ? "bg-[#101828] text-white"
                    : "bg-white text-[#475467] border border-[#E4E8F0] hover:text-[#101828]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-8">
            {visible.map((product, idx) => (
              <ScrollReveal key={product.slug} delay={idx * 0.05}>
                <InteractiveCard
                  spotlightColor="rgba(59, 107, 255, 0.10)"
                  tiltStrength={2.5}
                  className="rounded-2xl bg-white border border-[#E4E8F0] hover:border-[#C99A2E]/70 hover:shadow-xl shadow-xs group"
                >
                  <article className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-5 bg-[#101828] text-white p-7 sm:p-9 flex flex-col justify-between gap-6">
                  {product.coverImage ? (
                    <img
                      src={product.coverImage}
                      alt={product.name}
                      loading="lazy"
                      className="w-full aspect-video object-cover rounded-xl border border-white/10"
                    />
                  ) : (
                    <div className="rounded-xl border border-white/15 bg-[#17243A] p-6 space-y-3">
                      <span className="text-xs font-mono text-[#C99A2E]">
                        PRODUCT 0{idx + 1}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                        {product.name}
                      </h2>
                      <p className="text-xs uppercase tracking-[0.14em] text-slate-300">
                        {product.category}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {product.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-md bg-white/10 text-slate-200 text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                        {product.category}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101828] mt-1">
                        {product.name}
                      </h2>
                    </div>
                    <p className="text-base font-medium text-[#1D2939]">
                      {product.shortValueProp}
                    </p>
                    <p className="text-sm text-[#475467] leading-relaxed">
                      {product.fullDescription}
                    </p>

                    {product.features.length > 0 && (
                      <ul className="space-y-2 pt-2">
                        {product.features.slice(0, 3).map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2.5 text-sm text-[#344054]"
                          >
                            <CheckCircle2 className="h-4 w-4 text-[#C99A2E] shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="pt-5 border-t border-[#E4E8F0] flex flex-wrap items-center gap-3">
                    <Link
                      to={`/products/${product.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#101828] text-white text-sm font-semibold hover:bg-[#17243A] transition-colors"
                    >
                      <span>View Product Details</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    {product.demoVerified && product.demoUrl ? (
                      <a
                        href={product.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C99A2E] text-[#101828] text-sm font-semibold hover:bg-[#D8AA3F] transition-colors"
                      >
                        <span>Open Live Demo</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    ) : (
                      <Link
                        to={`/contact?topic=${encodeURIComponent(product.name)}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#CBD5E1] text-[#101828] text-sm font-semibold hover:bg-[#F5F7FA] hover:border-[#101828] transition-colors"
                      >
                        <span>{product.ctaLabel || "Request Walkthrough"}</span>
                      </Link>
                    )}
                  </div>
                </div>
                  </article>
                </InteractiveCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function LiveProductsPage() {
  const products = useQuery(api.cmsDomain.listProducts, { includeDrafts: false });
  return (
    <ProductsContent
      items={products && products.length > 0 ? products : DEFAULT_PRODUCTS}
    />
  );
}

export default function Products() {
  return (
    <CmsErrorBoundary fallback={<ProductsContent items={DEFAULT_PRODUCTS} />}>
      <LiveProductsPage />
    </CmsErrorBoundary>
  );
}
