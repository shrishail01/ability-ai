import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  DEFAULT_DESIGN_CONFIG,
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_NAVIGATION_ITEMS,
  GlobalDesignConfig,
  NavItemConfig,
} from "../../lib/defaultCmsData";
import { CheckCircle2, Palette, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Id } from "../../convex/_generated/dataModel";

export function AdminDesignPage() {
  const activeDesign = useQuery(api.cmsBuilder.getGlobalDesignSettings, { key: "active" });
  const saveDesign = useMutation(api.cmsBuilder.saveGlobalDesignSettings);

  const initial: GlobalDesignConfig = activeDesign
    ? {
        brandName: activeDesign.brandName,
        brandTagline: activeDesign.brandTagline,
        brandMessage: activeDesign.brandMessage,
        headingFont: activeDesign.headingFont,
        bodyFont: activeDesign.bodyFont,
        palette: JSON.parse(activeDesign.paletteJson),
        spacingPreset: activeDesign.spacingPreset as GlobalDesignConfig["spacingPreset"],
        radiusPreset: activeDesign.radiusPreset as GlobalDesignConfig["radiusPreset"],
        animationsEnabled: activeDesign.animationsEnabled,
        reducedMotionRespect: activeDesign.reducedMotionRespect,
        defaultThemeMode: activeDesign.defaultThemeMode as GlobalDesignConfig["defaultThemeMode"],
      }
    : DEFAULT_DESIGN_CONFIG;

  const [form, setForm] = useState<GlobalDesignConfig>(initial);

  const handleSave = async (publish: boolean) => {
    try {
      await saveDesign({
        key: publish ? "active" : "draft",
        brandName: form.brandName,
        brandTagline: form.brandTagline,
        brandMessage: form.brandMessage,
        headingFont: form.headingFont,
        bodyFont: form.bodyFont,
        paletteJson: JSON.stringify(form.palette),
        buttonPresetsJson: "{}",
        spacingPreset: form.spacingPreset,
        radiusPreset: form.radiusPreset,
        animationsEnabled: form.animationsEnabled,
        reducedMotionRespect: form.reducedMotionRespect,
        defaultThemeMode: form.defaultThemeMode,
      });
      toast.success(publish ? "Global design tokens published." : "Design draft saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save design settings.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#101828]">Global Design & Brand System</h1>
          <p className="text-sm text-[#667085] mt-1">
            Control brand identity, typography, palette tokens, corner radius, and motion accessibility site-wide.
          </p>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => handleSave(false)}
            className="px-4 py-2 rounded-lg border border-[#E4E8F0] bg-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Save className="h-4 w-4" /> Save Draft
          </button>
          <button
            type="button"
            onClick={() => handleSave(true)}
            className="px-4 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <CheckCircle2 className="h-4 w-4 text-[#C99A2E]" /> Publish Tokens
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-4">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Palette className="h-4 w-4 text-[#C99A2E]" /> Brand & Typography
          </h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#475467] mb-1">Brand Name</label>
              <input
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475467] mb-1">Core Brand Message</label>
              <input
                value={form.brandMessage}
                onChange={(e) => setForm({ ...form, brandMessage: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#475467] mb-1">Heading Font</label>
                <select
                  value={form.headingFont}
                  onChange={(e) => setForm({ ...form, headingFont: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
                >
                  <option value="Manrope">Manrope</option>
                  <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                  <option value="Inter">Inter</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475467] mb-1">Body Font</label>
                <select
                  value={form.bodyFont}
                  onChange={(e) => setForm({ ...form, bodyFont: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
                >
                  <option value="Inter">Inter</option>
                  <option value="Manrope">Manrope</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#475467] mb-1">Radius Preset</label>
                <select
                  value={form.radiusPreset}
                  onChange={(e) =>
                    setForm({ ...form, radiusPreset: e.target.value as GlobalDesignConfig["radiusPreset"] })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
                >
                  <option value="sharp">Sharp Editorial</option>
                  <option value="refined">Refined (Default)</option>
                  <option value="rounded">Soft Rounded</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475467] mb-1">Spacing Preset</label>
                <select
                  value={form.spacingPreset}
                  onChange={(e) =>
                    setForm({ ...form, spacingPreset: e.target.value as GlobalDesignConfig["spacingPreset"] })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
                >
                  <option value="compact">Compact</option>
                  <option value="balanced">Balanced</option>
                  <option value="spacious">Spacious</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-4">
          <h2 className="text-base font-bold">Colour Tokens</h2>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ["darkBg", "Primary Dark (#101828)"],
                ["deepNavy", "Deep Navy (#17243A)"],
                ["lightBg", "Light Surface (#FFFFFF)"],
                ["softBg", "Soft Background (#F5F7FA)"],
                ["accentPrimary", "Gold Accent (#C99A2E)"],
                ["accentSecondary", "Secondary Blue (#3B6BFF)"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="space-y-1">
                <label className="block text-xs font-medium text-[#475467]">{label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.palette[key]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        palette: { ...form.palette, [key]: e.target.value },
                      })
                    }
                    className="h-9 w-12 rounded border border-[#E4E8F0]"
                  />
                  <input
                    value={form.palette[key]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        palette: { ...form.palette, [key]: e.target.value },
                      })
                    }
                    className="flex-1 h-9 px-2.5 rounded border border-[#E4E8F0] text-xs font-mono"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E4E8F0] space-y-2">
            <label className="flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={form.animationsEnabled}
                onChange={(e) => setForm({ ...form, animationsEnabled: e.target.checked })}
              />
              <span>Enable scroll & entrance transitions</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={form.reducedMotionRespect}
                onChange={(e) => setForm({ ...form, reducedMotionRespect: e.target.checked })}
              />
              <span>Respect system prefers-reduced-motion accessibility</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminNavigationFooterPage() {
  const navItems = useQuery(api.cmsBuilder.listNavigationItems, { includeHidden: true }) ?? [];
  const footerRow = useQuery(api.cmsBuilder.getFooterConfig);
  const upsertNav = useMutation(api.cmsBuilder.upsertNavigationItem);
  const deleteNav = useMutation(api.cmsBuilder.deleteNavigationItem);
  const upsertFooter = useMutation(api.cmsBuilder.upsertFooterConfig);

  const [newNav, setNewNav] = useState<NavItemConfig>({
    label: "",
    href: "",
    location: "header",
    kind: "link",
    openInNewTab: false,
    visible: true,
    order: navItems.length + 1,
  });

  const [footerForm, setFooterForm] = useState({
    tagline: footerRow?.tagline ?? DEFAULT_FOOTER_CONFIG.tagline,
    description: footerRow?.description ?? DEFAULT_FOOTER_CONFIG.description,
    registrationLabel: footerRow?.registrationLabel ?? DEFAULT_FOOTER_CONFIG.registrationLabel,
    registrationNumber: footerRow?.registrationNumber ?? "",
    whatsappLabel: footerRow?.whatsappLabel ?? DEFAULT_FOOTER_CONFIG.whatsappLabel,
    whatsappUrl: footerRow?.whatsappUrl ?? DEFAULT_FOOTER_CONFIG.whatsappUrl,
    copyrightText: footerRow?.copyrightText ?? DEFAULT_FOOTER_CONFIG.copyrightText,
    showLegalModals: footerRow?.showLegalModals ?? true,
    columnsJson: footerRow?.columnsJson ?? DEFAULT_FOOTER_CONFIG.columnsJson,
    legalLinksJson: footerRow?.legalLinksJson ?? DEFAULT_FOOTER_CONFIG.legalLinksJson,
    socialLinksJson: footerRow?.socialLinksJson ?? DEFAULT_FOOTER_CONFIG.socialLinksJson,
  });

  const handleSeedNav = async () => {
    for (const item of DEFAULT_NAVIGATION_ITEMS) {
      await upsertNav(item);
    }
    toast.success("Default navigation seeded into Convex.");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#101828]">Navigation & Footer Manager</h1>
        <p className="text-sm text-[#667085] mt-1">
          Edit header menu links, Join on WhatsApp CTA, footer columns, and Udyam / MSME registration details.
        </p>
      </div>

      {/* Navigation Editor */}
      <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#101828]">Header Navigation Links</h2>
          {navItems.length === 0 && (
            <button
              type="button"
              onClick={handleSeedNav}
              className="px-3.5 py-1.5 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold"
            >
              Load Default Menu to DB
            </button>
          )}
        </div>

        <div className="space-y-2">
          {navItems.map((item) => (
            <div
              key={item._id}
              className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E4E8F0] grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
            >
              <div className="sm:col-span-3 font-semibold text-sm text-[#101828]">
                {item.label}
              </div>
              <div className="sm:col-span-4 text-xs font-mono text-[#475467] truncate">
                {item.href}
              </div>
              <div className="sm:col-span-2 text-xs uppercase text-[#667085]">
                {item.location} · #{item.order}
              </div>
              <div className="sm:col-span-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    upsertNav({
                      id: item._id,
                      label: item.label,
                      href: item.href,
                      location: item.location,
                      kind: item.kind,
                      openInNewTab: item.openInNewTab,
                      visible: !item.visible,
                      hideWhenEmptyBlog: item.hideWhenEmptyBlog,
                      order: item.order,
                    })
                  }
                  className={`px-2.5 py-1 rounded text-xs font-semibold ${
                    item.visible
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {item.visible ? "Visible" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteNav({ id: item._id as Id<"navigation_items"> })}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newNav.label || !newNav.href) return;
            await upsertNav(newNav);
            setNewNav({
              label: "",
              href: "",
              location: "header",
              kind: "link",
              openInNewTab: false,
              visible: true,
              order: navItems.length + 2,
            });
            toast.success("Navigation link saved.");
          }}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-3 border-t border-[#E4E8F0]"
        >
          <input
            value={newNav.label}
            onChange={(e) => setNewNav({ ...newNav, label: e.target.value })}
            placeholder="Label (e.g. Highlights)"
            className="sm:col-span-3 h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            value={newNav.href}
            onChange={(e) => setNewNav({ ...newNav, href: e.target.value })}
            placeholder="/highlights or https://..."
            className="sm:col-span-4 h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <select
            value={newNav.location}
            onChange={(e) =>
              setNewNav({ ...newNav, location: e.target.value as NavItemConfig["location"] })
            }
            className="sm:col-span-2 h-10 px-2 rounded-lg border border-[#E4E8F0] text-sm"
          >
            <option value="header">Header Link</option>
            <option value="cta">Header CTA</option>
          </select>
          <input
            type="number"
            value={newNav.order}
            onChange={(e) => setNewNav({ ...newNav, order: Number(e.target.value) || 0 })}
            className="sm:col-span-1 h-10 px-2 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <button
            type="submit"
            className="sm:col-span-2 h-10 rounded-lg bg-[#101828] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>
      </div>

      {/* Footer Config */}
      <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-4">
        <h2 className="text-base font-bold text-[#101828]">Footer, WhatsApp CTA & Udyam Registration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#475467] mb-1">Footer Tagline</label>
            <input
              value={footerForm.tagline}
              onChange={(e) => setFooterForm({ ...footerForm, tagline: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475467] mb-1">
              Udyam / MSME Registration Number (Shown when non-empty)
            </label>
            <input
              value={footerForm.registrationNumber}
              onChange={(e) =>
                setFooterForm({ ...footerForm, registrationNumber: e.target.value })
              }
              placeholder="e.g. UDYAM-KA-XX-XXXXXXX"
              className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475467] mb-1">WhatsApp CTA Label</label>
            <input
              value={footerForm.whatsappLabel}
              onChange={(e) => setFooterForm({ ...footerForm, whatsappLabel: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475467] mb-1">WhatsApp URL</label>
            <input
              value={footerForm.whatsappUrl}
              onChange={(e) => setFooterForm({ ...footerForm, whatsappUrl: e.target.value })}
              placeholder="https://chat.whatsapp.com/..."
              className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#475467] mb-1">Footer Description</label>
            <textarea
              rows={2}
              value={footerForm.description}
              onChange={(e) => setFooterForm({ ...footerForm, description: e.target.value })}
              className="w-full p-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#475467] mb-1">Copyright Text</label>
            <input
              value={footerForm.copyrightText}
              onChange={(e) => setFooterForm({ ...footerForm, copyrightText: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={async () => {
            await upsertFooter(footerForm);
            toast.success("Footer configuration saved.");
          }}
          className="px-5 py-2.5 rounded-lg bg-[#101828] text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <Save className="h-4 w-4 text-[#C99A2E]" /> Save Footer Configuration
        </button>
      </div>
    </div>
  );
}
