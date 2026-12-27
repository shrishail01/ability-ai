import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { Menu, X, MessageCircle, ArrowUpRight, Shield } from "lucide-react";
import { useCmsRuntime } from "./DesignSystemProvider";
import logoImg from "../../assets/logo.png";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { navItems, ctaNavItem, design } = useCmsRuntime();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return location.pathname === "/";
    return location.pathname === href || location.pathname.startsWith(`${href}/`);
  };

  // Dark hero routes keep dark header on initial load for seamless editorial framing
  const isDarkHeroRoute =
    location.pathname === "/" ||
    location.pathname.startsWith("/products") ||
    location.pathname.startsWith("/for-colleges") ||
    location.pathname.startsWith("/hackathon-cohort");

  const useDarkChrome = scrolled || isDarkHeroRoute;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
        useDarkChrome
          ? "bg-[#101828]/95 backdrop-blur-md border-white/10 text-white"
          : "bg-white/95 backdrop-blur-md border-[#E4E8F0] text-[#101828]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Left: Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-2"
          aria-label={`${design.brandName} Home`}
        >
          <span className="h-9 px-2.5 rounded-lg bg-white flex items-center justify-center shadow-xs border border-black/5">
            <img
              src={logoImg}
              alt={`${design.brandName} logo`}
              className="h-5 w-auto object-contain"
              width={92}
              height={20}
            />
          </span>
          <span className="hidden xl:inline-block text-[11px] font-medium tracking-[0.14em] uppercase opacity-75">
            {design.brandMessage}
          </span>
        </Link>

        {/* Center: Navigation Links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const active = isActive(item.href);
            const isExternal = item.openInNewTab || item.href.startsWith("http");
            const baseClass = `group px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 relative ${
              useDarkChrome
                ? active
                  ? "text-white bg-white/10"
                  : "text-slate-200 hover:text-white hover:bg-white/10"
                : active
                  ? "text-[#101828] bg-[#F5F7FA]"
                  : "text-[#475467] hover:text-[#101828] hover:bg-[#F5F7FA]"
            }`;

            if (isExternal) {
              return (
                <a
                  key={`${item.label}-${item.href}`}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={baseClass}
                >
                  {item.label}
                </a>
              );
            }

            return (
              <Link
                key={`${item.label}-${item.href}`}
                to={item.href}
                className={baseClass}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
                <span
                  className={`absolute bottom-1 left-3 right-3 h-0.5 rounded-full bg-[#C99A2E] transition-transform duration-200 origin-left ${
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </nav>

        {/* Right: Primary WhatsApp CTA + Mobile Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/admin"
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              useDarkChrome
                ? "text-slate-300 hover:text-white hover:bg-white/10"
                : "text-[#475467] hover:text-[#101828] hover:bg-[#F5F7FA]"
            }`}
            title="Admin Workspace"
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>

          {ctaNavItem && (
            ctaNavItem.href.startsWith("http") ? (
              <a
                href={ctaNavItem.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-[#C99A2E] text-[#101828] hover:bg-[#D8AA3F] transition-colors shadow-xs"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{ctaNavItem.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                to={ctaNavItem.href}
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-[#C99A2E] text-[#101828] hover:bg-[#D8AA3F] transition-colors shadow-xs"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{ctaNavItem.label}</span>
              </Link>
            )
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`lg:hidden p-2 rounded-lg border transition-colors ${
              useDarkChrome
                ? "border-white/15 text-white hover:bg-white/10"
                : "border-[#E4E8F0] text-[#101828] hover:bg-[#F5F7FA]"
            }`}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden bg-[#101828] text-white border-t border-white/10 px-4 py-5 space-y-2 max-h-[calc(100vh-4.5rem)] overflow-y-auto"
          role="dialog"
          aria-label="Mobile Navigation"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={`${item.label}-${item.href}`}
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/10 text-white border-l-2 border-[#C99A2E]"
                    : "text-slate-200 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="pt-3 mt-3 border-t border-white/10 flex flex-col gap-2.5">
            {ctaNavItem && (
              ctaNavItem.href.startsWith("http") ? (
                <a
                  href={ctaNavItem.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold bg-[#C99A2E] text-[#101828]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{ctaNavItem.label}</span>
                </a>
              ) : (
                <Link
                  to={ctaNavItem.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold bg-[#C99A2E] text-[#101828]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{ctaNavItem.label}</span>
                </Link>
              )
            )}
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium border border-white/15 text-slate-300"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Admin Dashboard</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
