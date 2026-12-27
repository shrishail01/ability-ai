import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../convex/_generated/api";
import { DEFAULT_PRODUCTS, ProductRecord } from "../lib/defaultCmsData";
import { getProductWorkflowSteps } from "../lib/productWorkflows";
import { ArrowRight, ArrowUpRight, CheckCircle2, Layers } from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";
import { InteractiveCard } from "../components/shared/InteractiveCard";
import { ScrollProgressBar, ScrollReveal } from "../components/shared/ScrollMotion";

function ProductsContent({ items }: { items: ProductRecord[] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [pinnedSlug, setPinnedSlug] = useState<string>(items[0]?.slug || "ascend");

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
            Hover or select any product below to inspect its workflow, core capabilities, and practical benefits right away.
          </p>
        </div>
      </section>

      {/* Editorial Tab Underline + Interactive Products */}
      <section className="py-16 sm:py-20 bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Clean underline filter bar (no heavy button clutter) */}
          <div className="flex flex-wrap gap-6 border-b border-[#E4E8F0]">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`pb-3 text-sm font-semibold relative transition-colors ${
                    active ? "text-[#101828]" : "text-[#667085] hover:text-[#101828]"
                  }`}
                >
                  {cat}
                  {active && (
                    <motion.span
                      layoutId="products-cat-line"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C99A2E]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-8">
            {visible.map((product, idx) => {
              const isExpanded = hoveredSlug === product.slug || pinnedSlug === product.slug;
              const workflowSteps = getProductWorkflowSteps(product.slug, product.features);

              return (
                <ScrollReveal key={product.slug} delay={idx * 0.05}>
                  <InteractiveCard
                    spotlightColor="rgba(59, 107, 255, 0.10)"
                    tiltStrength={2}
                    onClick={() => setPinnedSlug(product.slug)}
                    className="rounded-2xl bg-white border border-[#E4E8F0] hover:border-[#C99A2E]/70 hover:shadow-xl shadow-xs group cursor-pointer"
                  >
                    <article
                      onMouseEnter={() => setHoveredSlug(product.slug)}
                      onMouseLeave={() => setHoveredSlug(null)}
                      className="grid grid-cols-1 lg:grid-cols-12"
                    >
                      <div className="lg:col-span-5 bg-[#101828] text-white p-7 sm:p-9 flex flex-col justify-between gap-6">
                        {(product.coverImage || product.screenshots?.[0]) ? (
                          <img
                            src={product.coverImage || product.screenshots[0]}
                            alt={product.name}
                            loading="lazy"
                            className="w-full aspect-video object-cover rounded-xl border border-white/10 transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                        ) : (
                          <div className="rounded-xl border border-white/15 bg-[#17243A] p-6 space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-mono text-[#C99A2E]">
                                PRODUCT 0{idx + 1}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                {product.category}
                              </span>
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                              {product.name}
                            </h2>
                            <div className="grid grid-cols-2 gap-2 pt-1">
                              {workflowSteps.map((st) => (
                                <div
                                  key={st.code}
                                  className="p-2.5 rounded-lg bg-[#0F1726] border border-white/10"
                                >
                                  <span className="text-[10px] font-mono text-[#C99A2E]">
                                    {st.code}
                                  </span>
                                  <div className="text-xs font-semibold text-white mt-0.5">
                                    {st.label}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {product.techHighlights.map((tag) => (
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
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                                {product.category}
                              </span>
                              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101828] mt-1">
                                {product.name}
                              </h2>
                            </div>
                            <span className="text-xs text-[#667085]">
                              {isExpanded ? "Detailed View" : "Hover or click to inspect"}
                            </span>
                          </div>

                          <p className="text-base font-medium text-[#1D2939]">
                            {product.shortValueProp}
                          </p>
                          <p className="text-sm text-[#475467] leading-relaxed">
                            {product.fullDescription}
                          </p>

                          {/* Rich Animated Workflow & Value Expansion on Hover/Click */}
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.25 }}
                                className="overflow-hidden pt-3 border-t border-[#E4E8F0] space-y-4"
                              >
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {workflowSteps.map((st) => (
                                    <div
                                      key={st.code}
                                      className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E4E8F0]"
                                    >
                                      <span className="text-[10px] font-mono font-bold text-[#C99A2E]">
                                        STEP {st.code} · {st.label}
                                      </span>
                                      <p className="text-xs text-[#344054] mt-1">
                                        {st.detail}
                                      </p>
                                    </div>
                                  ))}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <ul className="space-y-1.5">
                                    {product.features.map((feat) => (
                                      <li
                                        key={feat}
                                        className="flex items-start gap-2 text-xs text-[#344054]"
                                      >
                                        <CheckCircle2 className="h-3.5 w-3.5 text-[#C99A2E] shrink-0 mt-0.5" />
                                        <span>{feat}</span>
                                      </li>
                                    ))}
                                  </ul>
                                  <ul className="space-y-1.5">
                                    {product.benefits.map((b) => (
                                      <li
                                        key={b}
                                        className="flex items-start gap-2 text-xs text-[#475467]"
                                      >
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#3B6BFF] mt-1.5 shrink-0" />
                                        <span>{b}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <div className="pt-4 border-t border-[#E4E8F0] flex flex-wrap items-center justify-between gap-3">
                          <Link
                            to={`/products/${product.slug}`}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-[#101828] hover:text-[#C99A2E] transition-colors"
                          >
                            <span>Full Architecture & Specs</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                          </Link>

                          {product.demoVerified && product.demoUrl && (
                            <a
                              href={product.demoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold hover:bg-[#D8AA3F]"
                            >
                              <span>Open Verified Demo</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  </InteractiveCard>
                </ScrollReveal>
              );
            })}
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
