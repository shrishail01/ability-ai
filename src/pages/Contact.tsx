import { useState } from "react";
import { useSearchParams } from "react-router";
import { useMutation, useAction } from "convex/react";
import { api } from "../convex/_generated/api";
import {
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  CheckCircle2,
} from "lucide-react";
import { SeoHead } from "../components/shared/SeoHead";
import { useCmsRuntime } from "../components/shared/DesignSystemProvider";

const INQUIRY_PATHS = [
  { id: "Student", label: "Student / Learner", hint: "Cohorts, Hackathon Cohort, or WhatsApp community" },
  { id: "College", label: "College / Institution", hint: "Youth Connect, workshops, sessions & campus sprints" },
  { id: "Business", label: "Business / Product", hint: "Ascend, GuruShakti, ClinicDoot, TapBill, Voice AI or Automations" },
] as const;

export default function Contact() {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get("type") || "Student";
  const initialTopic = searchParams.get("topic") || "";

  const { siteSettings, footer } = useCmsRuntime();
  const saveMessage = useMutation(api.cms.saveContactMessage);
  const sendEmail = useAction(api.cms.sendContactEmail);

  const [inquiryType, setInquiryType] = useState<string>(initialType);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    topic: initialTopic,
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const contactEmail = siteSettings.contact_email || "support@aibility.co.in";
  const officeAddress =
    siteSettings.office_address || "Vijayapura, Karnataka & Pune, Maharashtra, India";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const formatted = `[${inquiryType.toUpperCase()} INQUIRY]
Topic: ${form.topic || "General Inquiry"}
Phone/WhatsApp: ${form.phone || "Not provided"}
College / Organisation: ${form.organization || "Not provided"}

Message:
${form.message}`;

    try {
      await saveMessage({
        name: form.name,
        email: form.email,
        company: form.organization || undefined,
        organization: form.organization || undefined,
        phone: form.phone || undefined,
        inquiryType,
        formKey: "contact_main",
        service: form.topic || inquiryType,
        message: formatted,
      });

      try {
        await sendEmail({
          name: form.name,
          email: form.email,
          company: form.organization || undefined,
          service: form.topic || inquiryType,
          message: formatted,
          companyEmail: contactEmail,
        });
      } catch {
        // Inquiry stored safely in Convex even if external relay skips
      }

      setSubmitted(true);
    } catch {
      setError(`Unable to submit right now. Please write directly to ${contactEmail}.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <SeoHead
        route="/contact"
        title="Contact Aibility | Student, College & Business Inquiries"
        description="Connect with Aibility across Vijayapura & Pune for cohorts, college collaborations, or in-house AI product walkthroughs."
      />

      <section className="bg-[#101828] text-white pt-32 pb-18 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="eyebrow-label text-[#C99A2E]">Contact Aibility</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight max-w-3xl">
            Let's Discuss Programs, Campuses, or Products.
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Choose the inquiry track that fits best so your message reaches the right team promptly.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Form */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E4E8F0] p-7 sm:p-9 shadow-xs">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
                <h2 className="text-2xl font-bold text-[#101828]">Inquiry Sent</h2>
                <p className="text-sm text-[#475467] max-w-md mx-auto leading-relaxed">
                  Thank you, {form.name}. Your inquiry has been logged and sent to{" "}
                  <strong>{contactEmail}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: "",
                      email: "",
                      phone: "",
                      organization: "",
                      topic: "",
                      message: "",
                    });
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#101828] text-white text-sm font-semibold"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#667085] mb-3">
                    1. Who are you inquiring as?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {INQUIRY_PATHS.map((path) => (
                      <button
                        key={path.id}
                        type="button"
                        onClick={() => setInquiryType(path.id)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          inquiryType === path.id
                            ? "bg-[#101828] text-white border-[#101828]"
                            : "bg-[#F8FAFC] text-[#101828] border-[#E4E8F0] hover:border-[#CBD5E1]"
                        }`}
                      >
                        <div className="text-xs font-bold">{path.label}</div>
                        <div
                          className={`text-[11px] mt-1 leading-snug ${
                            inquiryType === path.id ? "text-slate-300" : "text-[#667085]"
                          }`}
                        >
                          {path.hint}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#344054] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your full name"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#E4E8F0] text-sm focus:outline-none focus:border-[#C99A2E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#344054] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#E4E8F0] text-sm focus:outline-none focus:border-[#C99A2E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#344054] mb-1.5">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 XXXXX XXXXX"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#E4E8F0] text-sm focus:outline-none focus:border-[#C99A2E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#344054] mb-1.5">
                      College / Company / City
                    </label>
                    <input
                      type="text"
                      value={form.organization}
                      onChange={(e) =>
                        setForm({ ...form, organization: e.target.value })
                      }
                      placeholder="Institution or organisation"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#E4E8F0] text-sm focus:outline-none focus:border-[#C99A2E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#344054] mb-1.5">
                    Topic / Product / Program of Interest
                  </label>
                  <input
                    type="text"
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    placeholder="e.g., 35–45 Day AI Training, Youth Connect, ClinicDoot, TapBill..."
                    className="w-full h-11 px-3.5 rounded-lg border border-[#E4E8F0] text-sm focus:outline-none focus:border-[#C99A2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#344054] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us how Aibility can help..."
                    className="w-full p-3.5 rounded-lg border border-[#E4E8F0] text-sm focus:outline-none focus:border-[#C99A2E]"
                  />
                </div>

                {error && <p className="text-xs text-red-600">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-lg bg-[#101828] text-white text-sm font-semibold hover:bg-[#17243A] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send Inquiry</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Direct Details */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-7 rounded-2xl bg-[#101828] text-white space-y-5">
              <h2 className="text-xl font-bold">Direct Channels</h2>
              <div className="space-y-4 text-sm text-slate-300">
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-start gap-3 hover:text-white transition-colors"
                >
                  <Mail className="h-5 w-5 text-[#C99A2E] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-400">
                      Support & Partnerships Email
                    </div>
                    <div className="font-medium text-white">{contactEmail}</div>
                  </div>
                </a>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#C99A2E] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-400">
                      Presence
                    </div>
                    <div>{officeAddress}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-[#C99A2E] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-400">
                      Working Hours
                    </div>
                    <div>Monday – Saturday · 10:00 AM – 6:30 PM IST</div>
                  </div>
                </div>
              </div>

              {footer.whatsappUrl.startsWith("http") && (
                <a
                  href={footer.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 w-full h-11 rounded-lg bg-[#C99A2E] text-[#101828] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#D8AA3F]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{footer.whatsappLabel}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
