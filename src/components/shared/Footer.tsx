import { useState } from "react";
import { Link } from "react-router";
import { Mail, MapPin, MessageCircle, ArrowUpRight, ShieldCheck, X } from "lucide-react";
import { useCmsRuntime } from "./DesignSystemProvider";
import { DEFAULT_LEGAL_CONTENT, parseJsonSafe } from "../../lib/defaultCmsData";
import logoImg from "../../assets/logo.png";

interface FooterColumn {
  title: string;
  links: Array<{ label: string; href: string }>;
}

interface FooterLink {
  label: string;
  href: string;
}

export function Footer() {
  const { footer, siteSettings, design } = useCmsRuntime();
  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | "cookies" | null>(null);

  const columns = parseJsonSafe<FooterColumn[]>(footer.columnsJson, []);
  const legalLinks = parseJsonSafe<FooterLink[]>(footer.legalLinksJson, []);
  const socialLinks = parseJsonSafe<FooterLink[]>(footer.socialLinksJson, []);

  const contactEmail = siteSettings.contact_email || "support@aibility.co.in";
  const officePresence =
    siteSettings.office_address || "Vijayapura, Karnataka & Pune, Maharashtra, India";
  const udyamNumber = (footer.registrationNumber || siteSettings.udyam_number || "").trim();

  const handleLegalClick = (href: string, e: React.MouseEvent) => {
    if (!footer.showLegalModals) return;
    if (href === "/privacy") {
      e.preventDefault();
      setLegalModal("privacy");
    } else if (href === "/terms") {
      e.preventDefault();
      setLegalModal("terms");
    } else if (href === "/cookies") {
      e.preventDefault();
      setLegalModal("cookies");
    }
  };

  const activeLegalDoc = legalModal ? DEFAULT_LEGAL_CONTENT[legalModal] : null;

  return (
    <footer className="bg-[#0B111E] text-slate-200 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <span className="h-9 px-3 rounded-lg bg-white inline-flex items-center">
                <img
                  src={logoImg}
                  alt={design.brandName}
                  className="h-5 w-auto object-contain"
                  width={92}
                  height={20}
                />
              </span>
              <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C99A2E]">
                {footer.tagline}
              </span>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              {footer.description}
            </p>

            <div className="space-y-2 text-sm text-slate-300">
              <a
                href={`mailto:${contactEmail}`}
                className="flex items-center gap-2.5 hover:text-white transition-colors"
              >
                <Mail className="h-4 w-4 text-[#C99A2E] shrink-0" />
                <span>{contactEmail}</span>
              </a>
              <div className="flex items-start gap-2.5 text-slate-400">
                <MapPin className="h-4 w-4 text-[#C99A2E] shrink-0 mt-0.5" />
                <span>{officePresence}</span>
              </div>
              {udyamNumber && (
                <div className="flex items-center gap-2.5 text-slate-300 pt-1">
                  <ShieldCheck className="h-4 w-4 text-[#C99A2E] shrink-0" />
                  <span className="text-xs">
                    {footer.registrationLabel}:{" "}
                    <strong className="text-white font-medium">{udyamNumber}</strong>
                  </span>
                </div>
              )}
            </div>

            <div className="pt-2">
              {footer.whatsappUrl.startsWith("http") ? (
                <a
                  href={footer.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold hover:bg-[#D8AA3F] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{footer.whatsappLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <Link
                  to={footer.whatsappUrl}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold hover:bg-[#D8AA3F] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{footer.whatsappLabel}</span>
                </Link>
              )}
            </div>
          </div>

          {/* Dynamic Columns */}
          {columns.map((col) => (
            <div key={col.title} className="lg:col-span-2 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-400">
                {col.title}
              </h3>
              <ul className="space-y-2.5 text-sm">
                {col.links.map((link) => (
                  <li key={`${col.title}-${link.label}`}>
                    {link.href.startsWith("http") || link.href.startsWith("mailto:") ? (
                      <a
                        href={link.href}
                        target={link.href.startsWith("http") ? "_blank" : undefined}
                        rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                        className="text-slate-300 hover:text-white transition-colors"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        to={link.href}
                        className="text-slate-300 hover:text-white transition-colors"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Connect & Legal Column */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-400">
              Connect & Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              {socialLinks
                .filter((s) => s.href && s.href !== "#")
                .map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target={s.href.startsWith("http") ? "_blank" : undefined}
                      rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
                    >
                      <span>{s.label}</span>
                      {s.href.startsWith("http") && <ArrowUpRight className="h-3.5 w-3.5" />}
                    </a>
                  </li>
                ))}
              {legalLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.href}
                    onClick={(e) => handleLegalClick(l.href, e)}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>{footer.copyrightText}</p>
          <div className="flex items-center gap-4 text-slate-500">
            <span>Vijayapura · Pune · Built by Aibility</span>
            <Link to="/admin" className="text-slate-400 hover:text-white transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Legal Quick Modal */}
      {activeLegalDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeLegalDoc.title}
        >
          <div className="bg-white text-[#101828] rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-[#E4E8F0]">
            <div className="px-6 py-4 border-b border-[#E4E8F0] flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">{activeLegalDoc.title}</h2>
                <p className="text-xs text-[#667085]">Last updated: {activeLegalDoc.updated}</p>
              </div>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-2 rounded-lg text-[#667085] hover:text-[#101828] hover:bg-[#F5F7FA]"
                aria-label="Close legal modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5 text-sm leading-relaxed text-[#344054]">
              {activeLegalDoc.sections.map((sec) => (
                <div key={sec.heading} className="space-y-1.5">
                  <h3 className="font-semibold text-[#101828]">{sec.heading}</h3>
                  <p>{sec.body}</p>
                </div>
              ))}
            </div>
            <div className="px-6 py-3 border-t border-[#E4E8F0] flex justify-end gap-3 bg-[#F5F7FA] rounded-b-xl">
              <Link
                to={`/${legalModal}`}
                onClick={() => setLegalModal(null)}
                className="text-xs font-medium text-[#475467] hover:text-[#101828] px-3 py-2"
              >
                Open Full Page
              </Link>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
