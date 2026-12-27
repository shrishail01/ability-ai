import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { ArrowRight, BookOpen } from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";

function BlogContent() {
  const posts = useQuery(api.cms.listBlogPosts) ?? [];
  const publishedPosts = posts.filter((p) => p.published !== false);

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <SeoHead
        route="/blog"
        title="Journal & Articles | Aibility"
        description="Articles and essays from the Aibility engineering and education team."
      />

      <section className="bg-[#101828] text-white pt-32 pb-18 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="eyebrow-label text-[#C99A2E]">Aibility Articles</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Engineering & Learning Notes.
          </h1>
          <p className="text-base text-slate-300 max-w-2xl">
            For monthly company milestones and campus stories, visit{" "}
            <Link to="/highlights" className="text-[#C99A2E] underline">
              Aibility Highlights
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#F5F7FA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {publishedPosts.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E4E8F0] p-10 text-center space-y-4">
              <BookOpen className="h-8 w-8 text-[#C99A2E] mx-auto" />
              <h2 className="text-2xl font-bold">Articles Coming Soon</h2>
              <p className="text-sm text-[#475467] max-w-lg mx-auto">
                Our written engineering articles will appear here once published from the Admin workspace. Meanwhile, browse our monthly achievements in Aibility Highlights.
              </p>
              <Link
                to="/highlights"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#101828] text-white text-sm font-semibold"
              >
                <span>Open Aibility Highlights</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedPosts.map((post) => (
                <article
                  key={post._id}
                  className="rounded-2xl bg-white border border-[#E4E8F0] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {post.image && (
                      <img
                        src={post.image}
                        alt={post.title}
                        loading="lazy"
                        className="w-full aspect-video object-cover border-b border-[#E4E8F0]"
                      />
                    )}
                    <div className="p-6 space-y-2.5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                        {post.category} · {post.readTime}
                      </span>
                      <h2 className="text-lg font-bold text-[#101828]">{post.title}</h2>
                      <p className="text-sm text-[#475467]">{post.excerpt}</p>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-[#E4E8F0] text-xs text-[#667085] flex justify-between">
                    <span>{post.author}</span>
                    <span>{post.date}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function Blog() {
  return (
    <CmsErrorBoundary fallback={<BlogContent />}>
      <BlogContent />
    </CmsErrorBoundary>
  );
}
