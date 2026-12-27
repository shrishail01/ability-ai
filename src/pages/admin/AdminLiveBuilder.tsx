import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  DEFAULT_COLLEGE_PROGRAMS,
  DEFAULT_COMMUNITY_ITEMS,
  DEFAULT_HOMEPAGE_SECTIONS,
  DEFAULT_LEADERSHIP,
  DEFAULT_PRODUCTS,
  DEFAULT_PROGRAMS,
  DEFAULT_SYSTEM_PAGES,
  PageSectionRecord,
  SectionButtonConfig,
  SectionStyleConfig,
  parseJsonSafe,
} from "../../lib/defaultCmsData";
import { DynamicHomeData, DynamicPageSection } from "../../components/home/HomeSections";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  History,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import type { Id } from "../../convex/_generated/dataModel";

export default function AdminLiveBuilder() {
  const pages = useQuery(api.cmsBuilder.listPages, { includeDrafts: true }) ?? [];
  const [selectedSlug, setSelectedSlug] = useState("home");
  const [viewportMode, setViewportMode] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewDraftMode, setPreviewDraftMode] = useState(true);
  const [newPageModal, setNewPageModal] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState("");
  const [newPageSlug, setNewPageSlug] = useState("");
  const [saving, setSaving] = useState(false);

  const pageBundle = useQuery(api.cmsBuilder.getPageBySlug, {
    slug: selectedSlug,
    includeDrafts: true,
  });
  const revisions = useQuery(api.cmsBuilder.listRevisions, { pageSlug: selectedSlug }) ?? [];

  const products = useQuery(api.cmsDomain.listProducts, { includeDrafts: true });
  const programs = useQuery(api.cmsDomain.listPrograms, { includeDrafts: true });
  const colleges = useQuery(api.cmsDomain.listCollegePrograms, { includeDrafts: true });
  const community = useQuery(api.cmsDomain.listCommunityItems, { includeDrafts: true });
  const highlights = useQuery(api.cmsDomain.listHighlights, { includeDrafts: true });
  const leadership = useQuery(api.cmsDomain.listLeadershipProfiles, { includeUnverified: true });

  const upsertPage = useMutation(api.cmsBuilder.upsertPage);
  const upsertSection = useMutation(api.cmsBuilder.upsertSection);
  const reorderSections = useMutation(api.cmsBuilder.reorderSections);
  const deleteSection = useMutation(api.cmsBuilder.deleteSection);
  const restoreRevision = useMutation(api.cmsBuilder.restoreRevisionSnapshot);

  const activeSections: PageSectionRecord[] = useMemo(() => {
    if (pageBundle?.sections && pageBundle.sections.length > 0) {
      return pageBundle.sections.map((s) => ({
        _id: s._id,
        pageSlug: s.pageSlug,
        sectionKey: s.sectionKey,
        sectionType: s.sectionType,
        title: s.title,
        subtitle: s.subtitle,
        eyebrow: s.eyebrow,
        body: s.body,
        itemsJson: s.itemsJson,
        buttonsJson: s.buttonsJson,
        mediaRefsJson: s.mediaRefsJson,
        styleConfigJson: s.styleConfigJson,
        visible: s.visible,
        isDraft: s.isDraft,
        order: s.order,
      }));
    }
    return selectedSlug === "home" ? DEFAULT_HOMEPAGE_SECTIONS : [];
  }, [pageBundle, selectedSlug]);

  const [editingKey, setEditingKey] = useState<string>("hero");
  const selectedSection =
    activeSections.find((s) => s.sectionKey === editingKey) || activeSections[0] || null;

  const [draftEdits, setDraftEdits] = useState<Record<string, PageSectionRecord>>({});
  const effectiveSection = selectedSection
    ? draftEdits[selectedSection.sectionKey] || selectedSection
    : null;

  const updateLocalSection = (patch: Partial<PageSectionRecord>) => {
    if (!effectiveSection) return;
    setDraftEdits((prev) => ({
      ...prev,
      [effectiveSection.sectionKey]: { ...effectiveSection, ...patch },
    }));
  };

  const handleSaveSection = async (publish: boolean) => {
    if (!effectiveSection) return;
    setSaving(true);
    try {
      await upsertSection({
        id: effectiveSection._id as Id<"page_sections"> | undefined,
        pageSlug: effectiveSection.pageSlug,
        sectionKey: effectiveSection.sectionKey,
        sectionType: effectiveSection.sectionType,
        title: effectiveSection.title,
        subtitle: effectiveSection.subtitle,
        eyebrow: effectiveSection.eyebrow,
        body: effectiveSection.body,
        itemsJson: effectiveSection.itemsJson,
        buttonsJson: effectiveSection.buttonsJson,
        mediaRefsJson: effectiveSection.mediaRefsJson,
        styleConfigJson: effectiveSection.styleConfigJson,
        visible: effectiveSection.visible,
        isDraft: !publish,
        order: effectiveSection.order,
        saveRevisionLabel: `${publish ? "Published" : "Draft"}: ${effectiveSection.sectionKey}`,
      });
      toast.success(publish ? "Section published live!" : "Draft saved with revision history.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save section.");
    } finally {
      setSaving(false);
    }
  };

  const handleSeedSectionsForHome = async () => {
    setSaving(true);
    try {
      for (const p of DEFAULT_SYSTEM_PAGES) {
        await upsertPage(p);
      }
      for (const s of DEFAULT_HOMEPAGE_SECTIONS) {
        await upsertSection(s);
      }
      toast.success("All homepage sections saved to Convex CMS.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error initializing sections.");
    } finally {
      setSaving(false);
    }
  };

  const handleMoveSection = async (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= activeSections.length) return;
    const ids = activeSections.map((s) => s._id).filter(Boolean) as Id<"page_sections">[];
    if (ids.length !== activeSections.length) {
      toast.info("Click 'Sync Default Sections to DB' first so sections can be persisted & reordered.");
      return;
    }
    const reordered = [...ids];
    const tmp = reordered[idx];
    reordered[idx] = reordered[swapIdx];
    reordered[swapIdx] = tmp;
    await reorderSections({ pageSlug: selectedSlug, orderedIds: reordered });
    toast.success("Section order updated.");
  };

  const handleCreateCustomPage = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = newPageSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
    if (!cleanSlug || !newPageTitle.trim()) return;
    await upsertPage({
      slug: cleanSlug,
      title: newPageTitle.trim(),
      route: `/pages/${cleanSlug}`,
      isSystemPage: false,
      showInNav: false,
      layoutPreset: "editorial",
      status: "published",
      order: pages.length + 1,
    });
    await upsertSection({
      pageSlug: cleanSlug,
      sectionKey: "hero",
      sectionType: "contact_banner",
      eyebrow: "CUSTOM PAGE",
      title: newPageTitle.trim(),
      subtitle: "Edit this section from the Live Page Builder.",
      styleConfigJson: JSON.stringify({
        themePreset: "dark",
        alignment: "left",
        spacingY: "normal",
        layoutVariant: "banner",
      }),
      visible: true,
      isDraft: false,
      order: 0,
    });
    setSelectedSlug(cleanSlug);
    setNewPageModal(false);
    setNewPageTitle("");
    setNewPageSlug("");
    toast.success(`Custom page /pages/${cleanSlug} created.`);
  };

  const handleAddCustomSection = async () => {
    const key = `custom-${Date.now().toString(36)}`;
    await upsertSection({
      pageSlug: selectedSlug,
      sectionKey: key,
      sectionType: "contact_banner",
      eyebrow: "NEW SECTION",
      title: "Custom Content Block",
      subtitle: "Update heading, description, buttons, and colour theme in the editor.",
      buttonsJson: JSON.stringify([{ label: "Learn More", href: "/contact", variant: "primary" }]),
      styleConfigJson: JSON.stringify({
        themePreset: "light",
        alignment: "left",
        spacingY: "normal",
        layoutVariant: "banner",
      }),
      visible: true,
      isDraft: true,
      order: activeSections.length,
    });
    setEditingKey(key);
    toast.success("New draft section added.");
  };

  const liveData: DynamicHomeData = {
    products: products && products.length > 0 ? products : DEFAULT_PRODUCTS,
    programs: programs && programs.length > 0 ? programs : DEFAULT_PROGRAMS,
    colleges: colleges && colleges.length > 0 ? colleges : DEFAULT_COLLEGE_PROGRAMS,
    community: community && community.length > 0 ? community : DEFAULT_COMMUNITY_ITEMS,
    highlights: highlights ?? [],
    leadership: leadership && leadership.length > 0 ? leadership : DEFAULT_LEADERSHIP,
    testimonials: [],
  };

  const mergedPreviewSections = activeSections.map((s) =>
    draftEdits[s.sectionKey] ? draftEdits[s.sectionKey] : s,
  );

  const styleCfg = parseJsonSafe<SectionStyleConfig>(
    effectiveSection?.styleConfigJson,
    {
      themePreset: "dark",
      alignment: "left",
      spacingY: "normal",
      layoutVariant: "editorial",
    },
  );
  const buttonsCfg = parseJsonSafe<SectionButtonConfig[]>(
    effectiveSection?.buttonsJson,
    [],
  );

  const pageOptions = pages.length > 0 ? pages : DEFAULT_SYSTEM_PAGES;

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="bg-white rounded-xl border border-[#E4E8F0] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <h1 className="text-lg font-extrabold text-[#101828]">
              Visual Live Page Builder
            </h1>
            <p className="text-xs text-[#667085]">
              Edit text, CTAs, theme surfaces, visibility & order with live responsive preview
            </p>
          </div>
          <select
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#E4E8F0] text-sm font-medium bg-[#F8FAFC]"
          >
            {pageOptions.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title} ({p.route})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setNewPageModal(true)}
            className="h-9 px-3 rounded-lg border border-[#E4E8F0] text-xs font-semibold hover:bg-[#F5F7FA] inline-flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> New Page
          </button>
          {selectedSlug === "home" && (!pageBundle?.sections || pageBundle.sections.length === 0) && (
            <button
              type="button"
              onClick={handleSeedSectionsForHome}
              disabled={saving}
              className="h-9 px-3 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold"
            >
              Sync Default Sections to DB
            </button>
          )}
        </div>

        {/* Viewport Toggle */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#E4E8F0] p-0.5 bg-[#F8FAFC]">
            {(
              [
                { id: "desktop", icon: Monitor },
                { id: "tablet", icon: Tablet },
                { id: "mobile", icon: Smartphone },
              ] as const
            ).map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewportMode(v.id)}
                  className={`p-1.5 rounded-md ${
                    viewportMode === v.id
                      ? "bg-[#101828] text-white"
                      : "text-[#667085] hover:text-[#101828]"
                  }`}
                  title={`${v.id} preview`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setPreviewDraftMode((v) => !v)}
            className={`h-9 px-3 rounded-lg border text-xs font-semibold ${
              previewDraftMode
                ? "bg-amber-50 border-[#C99A2E] text-[#101828]"
                : "bg-white border-[#E4E8F0] text-[#475467]"
            }`}
          >
            {previewDraftMode ? "Showing All + Drafts" : "Published View Only"}
          </button>
        </div>
      </div>

      {/* Split Builder Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="xl:col-span-5 space-y-5">
          {/* Section List */}
          <div className="bg-white rounded-xl border border-[#E4E8F0] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                Sections on "{selectedSlug}" ({activeSections.length})
              </h2>
              <button
                type="button"
                onClick={handleAddCustomSection}
                className="text-xs font-semibold text-[#C99A2E] hover:underline inline-flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Add Section
              </button>
            </div>

            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {activeSections.map((sec, idx) => (
                <div
                  key={sec.sectionKey}
                  className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    effectiveSection?.sectionKey === sec.sectionKey
                      ? "bg-[#101828] text-white border-[#101828]"
                      : "bg-[#F8FAFC] text-[#101828] border-[#E4E8F0]"
                  }`}
                  onClick={() => setEditingKey(sec.sectionKey)}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold truncate">
                      {idx + 1}. {sec.sectionKey}
                    </div>
                    <div className="text-[11px] opacity-75 truncate">{sec.title}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveSection(idx, -1);
                      }}
                      className="p-1 hover:opacity-75"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveSection(idx, 1);
                      }}
                      className="p-1 hover:opacity-75"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    {sec._id && !["hero", "intro", "pillars"].includes(sec.sectionKey) && (
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          await deleteSection({ id: sec._id as Id<"page_sections"> });
                          toast.success("Section removed.");
                        }}
                        className="p-1 text-red-400 hover:text-red-500"
                        title="Delete section"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section Inspector */}
          {effectiveSection && (
            <div className="bg-white rounded-xl border border-[#E4E8F0] p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E4E8F0] pb-3">
                <h2 className="text-sm font-bold text-[#101828]">
                  Edit: {effectiveSection.sectionKey}
                </h2>
                <button
                  type="button"
                  onClick={() => updateLocalSection({ visible: !effectiveSection.visible })}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold ${
                    effectiveSection.visible
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {effectiveSection.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {effectiveSection.visible ? "Visible" : "Hidden"}
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#667085] mb-1">
                    Eyebrow Label
                  </label>
                  <input
                    type="text"
                    value={effectiveSection.eyebrow || ""}
                    onChange={(e) => updateLocalSection({ eyebrow: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#E4E8F0] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#667085] mb-1">
                    Heading
                  </label>
                  <input
                    type="text"
                    value={effectiveSection.title}
                    onChange={(e) => updateLocalSection({ title: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#E4E8F0] text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#667085] mb-1">
                    Subtitle / Lead Copy
                  </label>
                  <textarea
                    rows={3}
                    value={effectiveSection.subtitle || ""}
                    onChange={(e) => updateLocalSection({ subtitle: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-[#E4E8F0] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#667085] mb-1">
                    Body Copy (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={effectiveSection.body || ""}
                    onChange={(e) => updateLocalSection({ body: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-[#E4E8F0] text-sm"
                  />
                </div>

                {/* Style Config Controls */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E4E8F0]">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-[#667085] mb-1">
                      Surface Theme
                    </label>
                    <select
                      value={styleCfg.themePreset}
                      onChange={(e) =>
                        updateLocalSection({
                          styleConfigJson: JSON.stringify({
                            ...styleCfg,
                            themePreset: e.target.value,
                          }),
                        })
                      }
                      className="w-full h-8 px-2 rounded border border-[#E4E8F0] text-xs"
                    >
                      <option value="dark">Ink Dark</option>
                      <option value="navy">Deep Navy</option>
                      <option value="light">Pure White</option>
                      <option value="soft">Soft Grey</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-[#667085] mb-1">
                      Alignment
                    </label>
                    <select
                      value={styleCfg.alignment}
                      onChange={(e) =>
                        updateLocalSection({
                          styleConfigJson: JSON.stringify({
                            ...styleCfg,
                            alignment: e.target.value,
                          }),
                        })
                      }
                      className="w-full h-8 px-2 rounded border border-[#E4E8F0] text-xs"
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-[#667085] mb-1">
                      Padding
                    </label>
                    <select
                      value={styleCfg.spacingY}
                      onChange={(e) =>
                        updateLocalSection({
                          styleConfigJson: JSON.stringify({
                            ...styleCfg,
                            spacingY: e.target.value,
                          }),
                        })
                      }
                      className="w-full h-8 px-2 rounded border border-[#E4E8F0] text-xs"
                    >
                      <option value="compact">Compact</option>
                      <option value="normal">Balanced</option>
                      <option value="spacious">Spacious</option>
                    </select>
                  </div>
                </div>

                {/* Button Editor */}
                <div className="pt-2 border-t border-[#E4E8F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase text-[#667085]">
                      CTA Buttons
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateLocalSection({
                          buttonsJson: JSON.stringify([
                            ...buttonsCfg,
                            { label: "New CTA", href: "/contact", variant: "primary" },
                          ]),
                        })
                      }
                      className="text-[11px] font-semibold text-[#C99A2E]"
                    >
                      + Add CTA
                    </button>
                  </div>
                  {buttonsCfg.map((btn, bIdx) => (
                    <div key={bIdx} className="grid grid-cols-12 gap-1.5 items-center">
                      <input
                        value={btn.label}
                        onChange={(e) => {
                          const next = [...buttonsCfg];
                          next[bIdx] = { ...btn, label: e.target.value };
                          updateLocalSection({ buttonsJson: JSON.stringify(next) });
                        }}
                        placeholder="Label"
                        className="col-span-4 h-8 px-2 rounded border border-[#E4E8F0] text-xs"
                      />
                      <input
                        value={btn.href}
                        onChange={(e) => {
                          const next = [...buttonsCfg];
                          next[bIdx] = { ...btn, href: e.target.value };
                          updateLocalSection({ buttonsJson: JSON.stringify(next) });
                        }}
                        placeholder="/route"
                        className="col-span-4 h-8 px-2 rounded border border-[#E4E8F0] text-xs"
                      />
                      <select
                        value={btn.variant}
                        onChange={(e) => {
                          const next = [...buttonsCfg];
                          next[bIdx] = {
                            ...btn,
                            variant: e.target.value as SectionButtonConfig["variant"],
                          };
                          updateLocalSection({ buttonsJson: JSON.stringify(next) });
                        }}
                        className="col-span-3 h-8 px-1 rounded border border-[#E4E8F0] text-xs"
                      >
                        <option value="primary">Gold</option>
                        <option value="secondary">Solid</option>
                        <option value="outline">Outline</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const next = buttonsCfg.filter((_, i) => i !== bIdx);
                          updateLocalSection({ buttonsJson: JSON.stringify(next) });
                        }}
                        className="col-span-1 text-red-500 text-xs"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-[#E4E8F0]">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveSection(false)}
                  className="flex-1 h-9 px-3 rounded-lg border border-[#E4E8F0] text-xs font-semibold hover:bg-[#F8FAFC] inline-flex items-center justify-center gap-1.5"
                >
                  <Save className="h-3.5 w-3.5" /> Save Draft
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveSection(true)}
                  className="flex-1 h-9 px-3 rounded-lg bg-[#101828] text-white text-xs font-semibold hover:bg-[#17243A] inline-flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#C99A2E]" /> Publish Live
                </button>
              </div>
            </div>
          )}

          {/* Revision History */}
          {revisions.length > 0 && (
            <div className="bg-white rounded-xl border border-[#E4E8F0] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#667085]">
                <History className="h-3.5 w-3.5 text-[#C99A2E]" /> Revision History
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {revisions.map((rev) => (
                  <div
                    key={rev._id}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#F8FAFC] border border-[#E4E8F0] text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[#101828] truncate">
                        v{rev.versionNumber} · {rev.label}
                      </div>
                      <div className="text-[10px] text-[#667085]">
                        {new Date(rev.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await restoreRevision({ revisionId: rev._id });
                        setDraftEdits({});
                        toast.success(`Restored v${rev.versionNumber}`);
                      }}
                      className="px-2.5 py-1 rounded bg-white border border-[#E4E8F0] hover:border-[#C99A2E] font-medium inline-flex items-center gap-1 shrink-0"
                    >
                      <RotateCcw className="h-3 w-3" /> Restore
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Live Responsive Preview */}
        <div className="xl:col-span-7 bg-[#E4E8F0] rounded-2xl p-4 sm:p-5 border border-[#CBD5E1] min-h-[700px] flex flex-col items-center">
          <div
            className={`bg-white rounded-xl shadow-xl overflow-hidden border border-black/10 transition-all duration-300 ${
              viewportMode === "mobile"
                ? "w-[375px] max-w-full"
                : viewportMode === "tablet"
                  ? "w-[768px] max-w-full"
                  : "w-full"
            }`}
          >
            {mergedPreviewSections.map((sec) => (
              <DynamicPageSection
                key={sec.sectionKey}
                section={sec}
                data={liveData}
                isPreview={previewDraftMode}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Create Custom Page Modal */}
      {newPageModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateCustomPage}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-[#E4E8F0] shadow-xl"
          >
            <h2 className="text-lg font-bold text-[#101828]">Create Custom CMS Page</h2>
            <div>
              <label className="block text-xs font-medium text-[#475467] mb-1">
                Page Title
              </label>
              <input
                type="text"
                required
                value={newPageTitle}
                onChange={(e) => setNewPageTitle(e.target.value)}
                placeholder="e.g., Campus Ambassadors"
                className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475467] mb-1">
                URL Slug (/pages/slug)
              </label>
              <input
                type="text"
                required
                value={newPageSlug}
                onChange={(e) => setNewPageSlug(e.target.value)}
                placeholder="campus-ambassadors"
                className="w-full h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewPageModal(false)}
                className="px-4 py-2 rounded-lg border border-[#E4E8F0] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold"
              >
                Create Page
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
