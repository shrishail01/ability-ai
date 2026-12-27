import { Link } from "react-router";
import { DEFAULT_LEGAL_CONTENT } from "../lib/defaultCmsData";
import { SeoHead } from "../components/shared/SeoHead";
import { ArrowLeft } from "lucide-react";

export default function LegalPage({ docKey }: { docKey: "privacy" | "terms" | "cookies" }) {
  const doc = DEFAULT_LEGAL_CONTENT[docKey];

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <SeoHead
        route={`/${docKey}`}
        title={`${doc.title} | Aibility`}
        description={`${doc.title} for Aibility (aibility.co.in).`}
      />

      <section className="bg-[#101828] text-white pt-32 pb-16 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return Home
          </Link>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {doc.title}
          </h1>
          <p className="text-sm text-slate-400">Updated {doc.updated}</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {doc.sections.map((sec) => (
            <div key={sec.heading} className="space-y-2 border-b border-[#E4E8F0] pb-6">
              <h2 className="text-xl font-bold text-[#101828]">{sec.heading}</h2>
              <p className="text-sm sm:text-base text-[#344054] leading-relaxed">
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
