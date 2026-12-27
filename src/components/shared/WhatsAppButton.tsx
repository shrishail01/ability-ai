import { Link } from "react-router";
import { MessageCircle } from "lucide-react";
import { useCmsRuntime } from "./DesignSystemProvider";

export function WhatsAppButton() {
  const { footer, siteSettings } = useCmsRuntime();
  const rawPhone = (siteSettings.contact_phone || "").replace(/[^\d]/g, "");
  const configuredUrl = (footer.whatsappUrl || siteSettings.whatsapp_url || "").trim();

  const href =
    configuredUrl && configuredUrl.startsWith("http")
      ? configuredUrl
      : rawPhone.length >= 10
        ? `https://wa.me/${rawPhone}`
        : "https://chat.whatsapp.com/CKRdTixOMqpJTJQRgRsq9m";

  if (href.startsWith("http")) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-40 h-12 px-4 rounded-full bg-[#101828] text-white border border-[#C99A2E]/50 shadow-xl hover:bg-[#17243A] transition-all flex items-center gap-2 text-xs font-semibold"
        aria-label="Join Aibility on WhatsApp"
      >
        <MessageCircle className="h-4 w-4 text-[#C99A2E]" />
        <span className="hidden sm:inline">WhatsApp Community</span>
      </a>
    );
  }

  return (
    <Link
      to={href}
      className="fixed bottom-5 right-5 z-40 h-12 px-4 rounded-full bg-[#101828] text-white border border-[#C99A2E]/50 shadow-xl hover:bg-[#17243A] transition-all flex items-center gap-2 text-xs font-semibold"
      aria-label="Join Aibility on WhatsApp"
    >
      <MessageCircle className="h-4 w-4 text-[#C99A2E]" />
      <span className="hidden sm:inline">WhatsApp Community</span>
    </Link>
  );
}
