import React, { createContext, useContext, useEffect, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  DEFAULT_DESIGN_CONFIG,
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_NAVIGATION_ITEMS,
  GlobalDesignConfig,
  NavItemConfig,
  parseJsonSafe,
} from "../../lib/defaultCmsData";
import { CmsErrorBoundary } from "./CmsErrorBoundary";

interface CmsRuntimeContextValue {
  design: GlobalDesignConfig;
  siteSettings: Record<string, string>;
  navItems: NavItemConfig[];
  ctaNavItem: NavItemConfig | null;
  footer: typeof DEFAULT_FOOTER_CONFIG;
  hasPublishedBlogPosts: boolean;
}

const CmsRuntimeContext = createContext<CmsRuntimeContextValue>({
  design: DEFAULT_DESIGN_CONFIG,
  siteSettings: {},
  navItems: DEFAULT_NAVIGATION_ITEMS.filter((i) => i.location === "header" && !i.hideWhenEmptyBlog),
  ctaNavItem: DEFAULT_NAVIGATION_ITEMS.find((i) => i.location === "cta") ?? null,
  footer: DEFAULT_FOOTER_CONFIG,
  hasPublishedBlogPosts: false,
});

function LiveCmsStateLoader({ children }: { children: React.ReactNode }) {
  const rawSiteSettings = useQuery(api.cms.getAllSiteSettings);
  const designRow = useQuery(api.cmsBuilder.getGlobalDesignSettings, { key: "active" });
  const navRows = useQuery(api.cmsBuilder.listNavigationItems, { includeHidden: false });
  const footerRow = useQuery(api.cmsBuilder.getFooterConfig);
  const blogPosts = useQuery(api.cms.listBlogPosts) ?? [];

  const publishedBlogCount = blogPosts.filter((p) => p.published !== false).length;
  const hasPublishedBlogPosts = publishedBlogCount > 0;

  const value = useMemo<CmsRuntimeContextValue>(() => {
    const siteSettings = rawSiteSettings ?? {};
    const palette = designRow
      ? parseJsonSafe(designRow.paletteJson, DEFAULT_DESIGN_CONFIG.palette)
      : DEFAULT_DESIGN_CONFIG.palette;

    const design: GlobalDesignConfig = designRow
      ? {
          brandName: designRow.brandName,
          brandTagline: designRow.brandTagline,
          brandMessage: designRow.brandMessage,
          headingFont: designRow.headingFont,
          bodyFont: designRow.bodyFont,
          palette,
          spacingPreset:
            (designRow.spacingPreset as GlobalDesignConfig["spacingPreset"]) || "balanced",
          radiusPreset:
            (designRow.radiusPreset as GlobalDesignConfig["radiusPreset"]) || "refined",
          animationsEnabled: designRow.animationsEnabled,
          reducedMotionRespect: designRow.reducedMotionRespect,
          defaultThemeMode:
            (designRow.defaultThemeMode as GlobalDesignConfig["defaultThemeMode"]) || "hybrid",
        }
      : DEFAULT_DESIGN_CONFIG;

    const sourceNav: NavItemConfig[] =
      navRows && navRows.length > 0
        ? navRows.map((n) => ({
            _id: n._id,
            label: n.label,
            href: n.href,
            location: n.location,
            kind: n.kind,
            openInNewTab: n.openInNewTab,
            visible: n.visible,
            hideWhenEmptyBlog: n.hideWhenEmptyBlog,
            badge: n.badge,
            order: n.order,
          }))
        : DEFAULT_NAVIGATION_ITEMS;

    const headerNav = sourceNav
      .filter((item) => item.location === "header" && item.visible)
      .filter((item) => !(item.hideWhenEmptyBlog && !hasPublishedBlogPosts))
      .sort((a, b) => a.order - b.order);

    const ctaNav =
      sourceNav.find((item) => item.location === "cta" && item.visible) ??
      DEFAULT_NAVIGATION_ITEMS.find((i) => i.location === "cta") ??
      null;

    const footer = footerRow
      ? {
          tagline: footerRow.tagline,
          description: footerRow.description,
          registrationLabel: footerRow.registrationLabel ?? "Udyam / MSME Registration",
          registrationNumber: footerRow.registrationNumber ?? siteSettings.udyam_number ?? "",
          columnsJson: footerRow.columnsJson,
          legalLinksJson: footerRow.legalLinksJson,
          socialLinksJson: footerRow.socialLinksJson,
          whatsappLabel: footerRow.whatsappLabel,
          whatsappUrl:
            (footerRow.whatsappUrl && footerRow.whatsappUrl.startsWith("http")
              ? footerRow.whatsappUrl
              : siteSettings.whatsapp_url) || "https://chat.whatsapp.com/CKRdTixOMqpJTJQRgRsq9m",
          copyrightText: footerRow.copyrightText,
          showLegalModals: footerRow.showLegalModals,
        }
      : {
          ...DEFAULT_FOOTER_CONFIG,
          registrationNumber: siteSettings.udyam_number ?? "",
          whatsappUrl: siteSettings.whatsapp_url || DEFAULT_FOOTER_CONFIG.whatsappUrl,
        };

    return {
      design,
      siteSettings,
      navItems: headerNav,
      ctaNavItem: ctaNav,
      footer,
      hasPublishedBlogPosts,
    };
  }, [designRow, footerRow, hasPublishedBlogPosts, navRows, rawSiteSettings]);

  useEffect(() => {
    const root = document.documentElement;
    const { palette, headingFont, bodyFont, radiusPreset } = value.design;
    root.style.setProperty("--brand-dark", palette.darkBg);
    root.style.setProperty("--brand-navy", palette.deepNavy);
    root.style.setProperty("--brand-charcoal", palette.charcoal);
    root.style.setProperty("--brand-light", palette.lightBg);
    root.style.setProperty("--brand-soft", palette.softBg);
    root.style.setProperty("--brand-border-light", palette.borderLight);
    root.style.setProperty("--brand-border-dark", palette.borderDark);
    root.style.setProperty("--brand-text-dark", palette.textDark);
    root.style.setProperty("--brand-text-muted", palette.textMuted);
    root.style.setProperty("--brand-text-light", palette.textLight);
    root.style.setProperty("--brand-gold", palette.accentPrimary);
    root.style.setProperty("--brand-blue", palette.accentSecondary);
    root.style.setProperty("--font-heading", `"${headingFont}", system-ui, sans-serif`);
    root.style.setProperty("--font-body", `"${bodyFont}", system-ui, sans-serif`);
    root.style.setProperty(
      "--radius",
      radiusPreset === "sharp" ? "0.25rem" : radiusPreset === "rounded" ? "1.125rem" : "0.75rem",
    );
  }, [value.design]);

  return (
    <CmsRuntimeContext.Provider value={value}>{children}</CmsRuntimeContext.Provider>
  );
}

export function DesignSystemProvider({ children }: { children: React.ReactNode }) {
  const defaultValue: CmsRuntimeContextValue = {
    design: DEFAULT_DESIGN_CONFIG,
    siteSettings: {},
    navItems: DEFAULT_NAVIGATION_ITEMS.filter((i) => i.location === "header" && !i.hideWhenEmptyBlog),
    ctaNavItem: DEFAULT_NAVIGATION_ITEMS.find((i) => i.location === "cta") ?? null,
    footer: DEFAULT_FOOTER_CONFIG,
    hasPublishedBlogPosts: false,
  };

  return (
    <CmsErrorBoundary
      fallback={
        <CmsRuntimeContext.Provider value={defaultValue}>
          {children}
        </CmsRuntimeContext.Provider>
      }
    >
      <LiveCmsStateLoader>{children}</LiveCmsStateLoader>
    </CmsErrorBoundary>
  );
}

export function useCmsRuntime() {
  return useContext(CmsRuntimeContext);
}
