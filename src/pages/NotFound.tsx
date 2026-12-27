import { Link } from "react-router";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#101828] text-white flex items-center justify-center px-4 py-28 overflow-x-clip">
      <div className="max-w-lg w-full text-center space-y-6">
        <div className="inline-flex h-14 w-14 rounded-2xl bg-white/10 border border-white/15 items-center justify-center mx-auto">
          <Compass className="h-7 w-7 text-[#C99A2E]" />
        </div>
        <div className="space-y-2">
          <p className="eyebrow-label text-[#C99A2E]">404 · Page Not Found</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            This destination does not exist.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Explore Aibility's products, practical training cohorts, college collaborations, or return home.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C99A2E] text-[#101828] text-sm font-semibold hover:bg-[#D8AA3F]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/programs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/20 text-white text-sm font-semibold hover:bg-white/10"
          >
            <span>Explore Programs</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
