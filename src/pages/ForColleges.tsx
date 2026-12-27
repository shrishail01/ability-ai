import { useState } from "react";
import { useMutation, useAction, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import {
  CollegeInitiativeRecord,
  DEFAULT_COLLEGE_PROGRAMS,
} from "../lib/defaultCmsData";
import {
  Building2,
  CheckCircle2,
  GraduationCap,
  Loader2,
  MapPin,
  Send,
} from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";
import { useCmsRuntime } from "../components/shared/DesignSystemProvider";
import { InteractiveCard } from "../components/shared/InteractiveCard";
import { ScrollProgressBar, ScrollReveal } from "../components/shared/ScrollMotion";

const INSTITUTIONAL_BENEFITS = [
  {
    title: "Practical Beyond Syllabus",
    desc: "Structured labs and live build exercises helping students move from textbook concepts to functioning prototypes.",
  },
  {
    title: "Hackathon & Competition Readiness",
    desc: "Guided frameworks preparing student teams to decode problem statements, build reliably, and pitch clearly.",
  },
  {
    title: "Flexible Campus Formats",
    desc: "Adaptable for single-day orientations, multi-day workshops, Youth Connect dialogues, or semester initiatives.",
  },
  {
    title: "Continuous Builder Pathway",
    desc: "Students stay connected via @aibility.ai, project reviews, and regional Vijayapura & Pune communities.",
  },
];

function ForCollegesView({ items }: { items: CollegeInitiativeRecord[] }) {
  const { siteSettings } = useCmsRuntime();
  const saveMessage = useMutation(api.cms.saveContactMessage);
  const sendEmail = useAction(api.cms.sendContactEmail);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    institution: "",
    programType: "College AI Session / Workshop",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const fullMessage = `[COLLEGE PARTNERSHIP INQUIRY]
Institution: ${form.institution}
Phone/WhatsApp: ${form.phone}
Requested Format: ${form.programType}

Details:
${form.message}`;

    try {
      await saveMessage({
        name: form.name,
        email: form.email,
        company: form.institution,
        organization: form.institution,
        phone: form.phone,
        inquiryType: "College",
        formKey: "college_partnership",
        service: form.programType,
        message: fullMessage,
      });

      try {
        await sendEmail({
          name: form.name,
          email: form.email,
          company: form.institution,
          service: form.programType,
          message: fullMessage,
          companyEmail: siteSettings.contact_email || "support@aibility.co.in",
        });
      } catch {
        // Record safely saved to Convex even if email relay unavailable
      }
      setSubmitted(true);
    } catch {
      setError("Could not send inquiry right now. Please write to support@aibility.co.in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <ScrollProgressBar />
      <SeoHead
        route="/for-colleges"
        title="For Colleges & Youth Connect | Aibility — Campus AI Sessions & Workshops"
        description="Bring practical AI workshops, Youth Connect, institutional collaborations, and hackathon sprints to your engineering college with Aibility."
      />

      <section className="bg-[#101828] text-white pt-32 pb-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15">
            <GraduationCap className="h-3.5 w-3.5 text-[#C99A2E]" />
            <span className="eyebrow-label text-[#FDE68A]">
              Institutional & Campus Collaborations
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl">
            For Colleges, Student Chapters & Youth Connect.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Partner with Aibility to host Youth Connect dialogues, institutional collaborations, hands-on AI & cybersecurity workshops, and structured campus hackathons.
          </p>
        </div>
      </section>

      {/* Offerings */}
      <section className="py-16 sm:py-20 bg-[#F5F7FA] border-b border-[#E4E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="eyebrow-label text-[#C99A2E]">Campus Initiatives</p>
            <h2 className="text-3xl font-extrabold">Formats Built for Students & Faculty</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {items
              .filter((c) => c.status === "published")
              .map((item, idx) => (
                <ScrollReveal key={item.slug} delay={idx * 0.06}>
                  <InteractiveCard
                    spotlightColor="rgba(201, 154, 46, 0.14)"
                    className="rounded-2xl bg-white border border-[#E4E8F0] hover:border-[#C99A2E]/70 hover:shadow-lg p-7 h-full group"
                  >
                    <article className="flex flex-col justify-between gap-5 h-full">
                  <div className="space-y-3">
                    {item.coverImage && (
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        loading="lazy"
                        className="w-full aspect-video object-cover rounded-xl mb-3 border border-[#E4E8F0]"
                      />
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                        {item.programCategory.replace("_", " ")}
                      </span>
                      {item.location && (
                        <span className="inline-flex items-center gap-1 text-xs text-[#667085]">
                          <MapPin className="h-3.5 w-3.5" /> {item.location}
                        </span>
                      )}
                    </div>
                    <h3 className="text-2xl font-bold text-[#101828]">{item.title}</h3>
                    <p className="text-sm text-[#475467] leading-relaxed">
                      {item.description}
                    </p>
                    <ul className="space-y-2 pt-2">
                      {item.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2 text-sm text-[#344054]">
                          <CheckCircle2 className="h-4 w-4 text-[#C99A2E] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                    </article>
                  </InteractiveCard>
                </ScrollReveal>
              ))}
          </div>
        </div>
      </section>

      {/* Benefits & College Proposal Form */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <p className="eyebrow-label text-[#C99A2E]">Why Institutions Collaborate</p>
            <h2 className="text-3xl font-extrabold text-[#101828]">
              Practical Execution Without Empty Buzzwords.
            </h2>
            <div className="space-y-4">
              {INSTITUTIONAL_BENEFITS.map((b) => (
                <div
                  key={b.title}
                  className="p-5 rounded-xl bg-[#F8FAFC] border border-[#E4E8F0] space-y-1.5"
                >
                  <h3 className="text-base font-bold text-[#101828]">{b.title}</h3>
                  <p className="text-sm text-[#475467] leading-relaxed">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-[#101828] text-white p-7 sm:p-9 border border-white/10 shadow-xl">
              <div className="space-y-2 mb-6">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C99A2E]">
                  <Building2 className="h-4 w-4" /> Campus Inquiry
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold">
                  Request a College Session or Collaboration
                </h2>
                <p className="text-sm text-slate-300">
                  Share your institution details and preferred dates. Our coordination team responds via email or WhatsApp during IST working hours.
                </p>
              </div>

              {submitted ? (
                <div className="p-6 rounded-xl bg-emerald-500/15 border border-emerald-400/30 space-y-2">
                  <h3 className="text-lg font-bold text-white">Inquiry Received</h3>
                  <p className="text-sm text-slate-200">
                    Thank you. Your campus inquiry has been recorded and routed to {siteSettings.contact_email || "support@aibility.co.in"}.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Faculty / Coordinator name"
                        className="w-full h-11 px-3.5 rounded-lg bg-[#17243A] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C99A2E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Official Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="coordinator@college.edu"
                        className="w-full h-11 px-3.5 rounded-lg bg-[#17243A] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C99A2E]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Institution / College Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.institution}
                        onChange={(e) => setForm({ ...form, institution: e.target.value })}
                        placeholder="College & City"
                        className="w-full h-11 px-3.5 rounded-lg bg-[#17243A] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C99A2E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+91 XXXXX XXXXX"
                        className="w-full h-11 px-3.5 rounded-lg bg-[#17243A] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C99A2E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Initiative Format
                    </label>
                    <select
                      value={form.programType}
                      onChange={(e) => setForm({ ...form, programType: e.target.value })}
                      className="w-full h-11 px-3.5 rounded-lg bg-[#17243A] border border-white/15 text-sm text-white focus:outline-none focus:border-[#C99A2E]"
                    >
                      <option>College AI Session / Workshop</option>
                      <option>Youth Connect Program</option>
                      <option>Institutional Training Collaboration</option>
                      <option>Campus Hackathon Cohort / Sprint</option>
                      <option>Cybersecurity Training Workshop</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Batch Size, Department & Preferred Timing *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Share department, tentative dates, and goals..."
                      className="w-full p-3.5 rounded-lg bg-[#17243A] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C99A2E]"
                    />
                  </div>

                  {error && <p className="text-xs text-red-400">{error}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-12 rounded-lg bg-[#C99A2E] text-[#101828] font-semibold text-sm hover:bg-[#D8AA3F] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Submit Campus Inquiry</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function LiveForCollegesPage() {
  const rows = useQuery(api.cmsDomain.listCollegePrograms, { includeDrafts: false });
  return (
    <ForCollegesView
      items={rows && rows.length > 0 ? rows : DEFAULT_COLLEGE_PROGRAMS}
    />
  );
}

export default function ForColleges() {
  return (
    <CmsErrorBoundary fallback={<ForCollegesView items={DEFAULT_COLLEGE_PROGRAMS} />}>
      <LiveForCollegesPage />
    </CmsErrorBoundary>
  );
}
