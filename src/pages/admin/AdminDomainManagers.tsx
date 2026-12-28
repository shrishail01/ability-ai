import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  CollegeInitiativeRecord,
  CommunityItemRecord,
  DEFAULT_COLLEGE_PROGRAMS,
  DEFAULT_COMMUNITY_ITEMS,
  DEFAULT_LEADERSHIP,
  DEFAULT_PRODUCTS,
  DEFAULT_PROGRAMS,
  ProductRecord,
  ProgramRecord,
} from "../../lib/defaultCmsData";
import {
  Award,
  Building2,
  Calendar,
  Cpu,
  Edit3,
  FolderOpen,
  GraduationCap,
  Image as ImageIcon,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type { Id } from "../../convex/_generated/dataModel";

async function uploadToConvex(
  file: File,
  getUploadUrl: () => Promise<string>,
): Promise<string> {
  const url = await getUploadUrl();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });
  const data = (await res.json()) as { storageId: string };
  return data.storageId;
}

export function AdminProductsPage() {
  const rows = useQuery(api.cmsDomain.listProducts, { includeDrafts: true }) ?? [];
  const videos = useQuery(api.cmsMedia.listVideoAssets, { includeDrafts: true }) ?? [];
  const models3d = useQuery(api.cmsMedia.listModel3DAssets, { includeDrafts: true }) ?? [];
  const upsert = useMutation(api.cmsDomain.upsertProduct);
  const remove = useMutation(api.cmsDomain.deleteProduct);
  const getUploadUrl = useMutation(api.cmsMedia.generateMediaUploadUrl);

  const [editing, setEditing] = useState<Partial<ProductRecord> | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleSeed = async () => {
    for (const p of DEFAULT_PRODUCTS) await upsert(p);
    toast.success("Default Aibility product suite synced to database.");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name || !editing?.slug) return;
    await upsert({
      id: editing._id as Id<"products"> | undefined,
      slug: editing.slug.trim().toLowerCase(),
      name: editing.name.trim(),
      shortValueProp: editing.shortValueProp || "",
      fullDescription: editing.fullDescription || "",
      category: editing.category || "In-House Product",
      coverImage: editing.coverImage || "",
      screenshots: editing.screenshots || [],
      features: editing.features || [],
      benefits: editing.benefits || [],
      tags: editing.tags || [],
      techHighlights: editing.techHighlights || [],
      demoUrl: editing.demoUrl || "",
      demoVerified: Boolean(editing.demoVerified),
      ctaLabel: editing.ctaLabel || "Request Walkthrough",
      videoAssetId: editing.videoAssetId || undefined,
      model3dAssetId: editing.model3dAssetId || undefined,
      featured: Boolean(editing.featured),
      status: editing.status || "published",
      order: editing.order ?? rows.length + 1,
    });
    setEditing(null);
    toast.success("Product saved.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#101828]">Products Suite</h1>
          <p className="text-sm text-[#667085]">
            Ascend, GuruShakti, ClinicDoot, TapBill, AI Calling Agent, AI Automations
          </p>
        </div>
        <div className="flex gap-2">
          {rows.length === 0 && (
            <button
              type="button"
              onClick={handleSeed}
              className="px-4 py-2 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold"
            >
              Load Default Products
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              setEditing({
                slug: "",
                name: "",
                category: "In-House AI Product",
                shortValueProp: "",
                fullDescription: "",
                screenshots: [],
                features: [],
                benefits: [],
                tags: [],
                techHighlights: [],
                demoVerified: false,
                featured: true,
                status: "published",
                order: rows.length + 1,
              })
            }
            className="px-4 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" /> Add Product
          </button>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-[#101828]">
            {editing._id ? `Edit ${editing.name}` : "Create Product"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required
              placeholder="Product Name"
              value={editing.name || ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
            <input
              required
              placeholder="Slug (e.g. ascend)"
              value={editing.slug || ""}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
            <input
              placeholder="Category"
              value={editing.category || ""}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
            <select
              value={editing.status || "published"}
              onChange={(e) =>
                setEditing({ ...editing, status: e.target.value as ProductRecord["status"] })
              }
              className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
            <input
              placeholder="Short Value Proposition"
              value={editing.shortValueProp || ""}
              onChange={(e) => setEditing({ ...editing, shortValueProp: e.target.value })}
              className="md:col-span-2 h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
            <textarea
              rows={3}
              placeholder="Full Description"
              value={editing.fullDescription || ""}
              onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })}
              className="md:col-span-2 p-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
            <input
              placeholder="Verified Demo URL (leave blank until live)"
              value={editing.demoUrl || ""}
              onChange={(e) => setEditing({ ...editing, demoUrl: e.target.value })}
              className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
            <label className="flex items-center gap-2 text-sm text-[#344054]">
              <input
                type="checkbox"
                checked={Boolean(editing.demoVerified)}
                onChange={(e) =>
                  setEditing({ ...editing, demoVerified: e.target.checked })
                }
              />
              <span>Demo URL is verified & live</span>
            </label>
            <textarea
              rows={2}
              placeholder="Features (comma-separated)"
              value={(editing.features || []).join(", ")}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  features: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                })
              }
              className="p-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
            <textarea
              rows={2}
              placeholder="Benefits (comma-separated)"
              value={(editing.benefits || []).join(", ")}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  benefits: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                })
              }
              className="p-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
            <select
              value={editing.videoAssetId || ""}
              onChange={(e) => setEditing({ ...editing, videoAssetId: e.target.value })}
              className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            >
              <option value="">Optional Attached Video...</option>
              {videos.map((v) => (
                <option key={v._id} value={v._id}>
                  Video: {v.title}
                </option>
              ))}
            </select>
            <select
              value={editing.model3dAssetId || ""}
              onChange={(e) => setEditing({ ...editing, model3dAssetId: e.target.value })}
              className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            >
              <option value="">Optional Attached 3D Model...</option>
              {models3d.map((m) => (
                <option key={m._id} value={m._id}>
                  3D Model: {m.title}
                </option>
              ))}
            </select>
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E4E8F0]">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#344054]">
                  Card Cover Photo (Shown on Product Card)
                </label>
                <input
                  type="text"
                  placeholder="Or paste photo URL / /products/..."
                  value={editing.coverImage || ""}
                  onChange={(e) => setEditing({ ...editing, coverImage: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-[#E4E8F0] text-xs"
                />
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    try {
                      const sid = await uploadToConvex(file, () => getUploadUrl({}));
                      setEditing((prev) => ({ ...prev, coverImage: sid }));
                      toast.success("Card photo uploaded.");
                    } finally {
                      setUploading(false);
                    }
                  }}
                  className="text-xs block"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#344054]">
                  Additional Product Screenshots ({(editing.screenshots || []).length})
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={async (e) => {
                    const files = e.target.files;
                    if (!files || files.length === 0) return;
                    setUploading(true);
                    try {
                      const uploadedIds: string[] = [];
                      for (let i = 0; i < files.length; i++) {
                        uploadedIds.push(await uploadToConvex(files[i], () => getUploadUrl({})));
                      }
                      setEditing((prev) => ({
                        ...prev,
                        screenshots: [...(prev?.screenshots || []), ...uploadedIds],
                      }));
                      toast.success(`${uploadedIds.length} screenshot(s) uploaded.`);
                    } finally {
                      setUploading(false);
                    }
                  }}
                  className="text-xs block"
                />
                {uploading && <Loader2 className="h-4 w-4 animate-spin text-[#C99A2E]" />}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold"
            >
              Save Product
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-[#E4E8F0] text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rows.map((p) => (
          <div
            key={p._id}
            className="bg-white rounded-xl border border-[#E4E8F0] p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#C99A2E] uppercase">{p.category}</span>
                <span className="px-2 py-0.5 rounded bg-[#F5F7FA] text-[#475467]">
                  {p.status}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#101828] flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[#C99A2E]" /> {p.name}
              </h3>
              <p className="text-xs text-[#667085]">{p.shortValueProp}</p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E4E8F0]">
              <button
                type="button"
                onClick={() => setEditing(p)}
                className="p-1.5 rounded hover:bg-[#F5F7FA] text-[#101828]"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => remove({ id: p._id })}
                className="p-1.5 rounded hover:bg-red-50 text-red-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminProgramsPage() {
  const rows = useQuery(api.cmsDomain.listPrograms, { includeDrafts: true }) ?? [];
  const upsert = useMutation(api.cmsDomain.upsertProgram);
  const remove = useMutation(api.cmsDomain.deleteProgram);
  const [editing, setEditing] = useState<Partial<ProgramRecord> | null>(null);

  const handleSeed = async () => {
    for (const p of DEFAULT_PROGRAMS) await upsert(p);
    toast.success("Default programs seeded.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#101828]">Programs & Cohorts</h1>
          <p className="text-sm text-[#667085]">
            35–45 Day Hands-on AI Training, Hackathon Cohort, Cybersecurity, ORBIT Aerospace, Workshops
          </p>
        </div>
        <div className="flex gap-2">
          {rows.length === 0 && (
            <button
              type="button"
              onClick={handleSeed}
              className="px-4 py-2 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold"
            >
              Load Default Programs
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              setEditing({
                slug: "",
                name: "",
                duration: "4 Weeks",
                description: "",
                skills: [],
                outcomes: [],
                gallery: [],
                featured: true,
                status: "published",
                order: rows.length + 1,
              })
            }
            className="px-4 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" /> Add Program
          </button>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!editing.name || !editing.slug) return;
            await upsert({
              id: editing._id as Id<"programs"> | undefined,
              slug: editing.slug.trim().toLowerCase(),
              name: editing.name.trim(),
              subtitle: editing.subtitle || undefined,
              description: editing.description || "",
              duration: editing.duration || "Structured Track",
              mode: editing.mode || "Hands-on Practical",
              skills: editing.skills || [],
              eligibility: editing.eligibility || undefined,
              outcomes: editing.outcomes || [],
              gallery: editing.gallery || [],
              externalRoute: editing.externalRoute || undefined,
              ctaLabel: editing.ctaLabel || "Explore Program",
              featured: Boolean(editing.featured),
              status: editing.status || "published",
              order: editing.order ?? rows.length + 1,
            });
            setEditing(null);
            toast.success("Program saved.");
          }}
          className="bg-white rounded-2xl border border-[#E4E8F0] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Program Name"
            value={editing.name || ""}
            onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            required
            placeholder="Slug"
            value={editing.slug || ""}
            onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            placeholder="Duration (e.g. 35–45 Days)"
            value={editing.duration || ""}
            onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            placeholder="Optional Custom Route (e.g. /hackathon-cohort)"
            value={editing.externalRoute || ""}
            onChange={(e) => setEditing({ ...editing, externalRoute: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <textarea
            rows={3}
            placeholder="Description"
            value={editing.description || ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="md:col-span-2 p-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <textarea
            rows={2}
            placeholder="Skills (comma-separated)"
            value={(editing.skills || []).join(", ")}
            onChange={(e) =>
              setEditing({
                ...editing,
                skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
              })
            }
            className="p-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <textarea
            rows={2}
            placeholder="Outcomes (comma-separated)"
            value={(editing.outcomes || []).join(", ")}
            onChange={(e) =>
              setEditing({
                ...editing,
                outcomes: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
              })
            }
            className="p-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <div className="md:col-span-2 flex gap-2">
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold"
            >
              Save Program
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-[#E4E8F0] text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {rows.map((item) => (
          <div
            key={item._id}
            className="bg-white rounded-xl border border-[#E4E8F0] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 text-xs text-[#C99A2E] font-semibold">
                <GraduationCap className="h-4 w-4" /> {item.duration} · {item.status}
              </div>
              <h3 className="font-bold text-base text-[#101828] mt-0.5">{item.name}</h3>
              <p className="text-xs text-[#667085] mt-1 line-clamp-1">{item.description}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(item)}
                className="p-2 rounded hover:bg-[#F5F7FA]"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => remove({ id: item._id })}
                className="p-2 rounded hover:bg-red-50 text-red-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCollegesPage() {
  const rows = useQuery(api.cmsDomain.listCollegePrograms, { includeDrafts: true }) ?? [];
  const upsert = useMutation(api.cmsDomain.upsertCollegeProgram);
  const remove = useMutation(api.cmsDomain.deleteCollegeProgram);
  const [editing, setEditing] = useState<Partial<CollegeInitiativeRecord> | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#101828]">For Colleges & Youth Connect</h1>
          <p className="text-sm text-[#667085]">Youth Connect, Campus Workshops, Institutional Collaborations, Hackathons</p>
        </div>
        <div className="flex gap-2">
          {rows.length === 0 && (
            <button
              type="button"
              onClick={async () => {
                for (const c of DEFAULT_COLLEGE_PROGRAMS) await upsert(c);
                toast.success("Default college initiatives loaded.");
              }}
              className="px-4 py-2 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold"
            >
              Load Defaults
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              setEditing({
                slug: "",
                title: "",
                programCategory: "workshop",
                description: "",
                highlights: [],
                gallery: [],
                featured: true,
                status: "published",
                order: rows.length + 1,
              })
            }
            className="px-4 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" /> Add Initiative
          </button>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!editing.title || !editing.slug) return;
            await upsert({
              id: editing._id as Id<"college_programs"> | undefined,
              slug: editing.slug.trim().toLowerCase(),
              title: editing.title.trim(),
              programCategory: editing.programCategory || "workshop",
              description: editing.description || "",
              highlights: editing.highlights || [],
              location: editing.location || undefined,
              gallery: editing.gallery || [],
              featured: Boolean(editing.featured),
              status: editing.status || "published",
              order: editing.order ?? rows.length + 1,
            });
            setEditing(null);
            toast.success("Campus initiative saved.");
          }}
          className="bg-white rounded-2xl border border-[#E4E8F0] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Title"
            value={editing.title || ""}
            onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            required
            placeholder="Slug"
            value={editing.slug || ""}
            onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <select
            value={editing.programCategory || "workshop"}
            onChange={(e) =>
              setEditing({
                ...editing,
                programCategory: e.target.value as CollegeInitiativeRecord["programCategory"],
              })
            }
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          >
            <option value="youth_connect">Youth Connect</option>
            <option value="workshop">Workshop</option>
            <option value="session">AI Session</option>
            <option value="hackathon">Hackathon Event</option>
            <option value="collaboration">Institutional Collaboration</option>
          </select>
          <input
            placeholder="Location (optional)"
            value={editing.location || ""}
            onChange={(e) => setEditing({ ...editing, location: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <textarea
            rows={3}
            placeholder="Description"
            value={editing.description || ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="md:col-span-2 p-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <div className="md:col-span-2 flex gap-2">
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-[#E4E8F0] text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {rows.map((c) => (
          <div
            key={c._id}
            className="bg-white rounded-xl border border-[#E4E8F0] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 text-xs text-[#C99A2E] font-semibold uppercase">
                <Building2 className="h-4 w-4" /> {c.programCategory.replace("_", " ")}
              </div>
              <h3 className="font-bold text-[#101828] mt-0.5">{c.title}</h3>
              <p className="text-xs text-[#667085] mt-1">{c.description}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(c)} className="p-2">
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => remove({ id: c._id })}
                className="p-2 text-red-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCommunityPage() {
  const rows = useQuery(api.cmsDomain.listCommunityItems, { includeDrafts: true }) ?? [];
  const upsert = useMutation(api.cmsDomain.upsertCommunityItem);
  const remove = useMutation(api.cmsDomain.deleteCommunityItem);
  const [editing, setEditing] = useState<Partial<CommunityItemRecord> | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#101828]">Community & Events</h1>
          <p className="text-sm text-[#667085]">WhatsApp Community, @aibility.ai, Vijayapura events</p>
        </div>
        <div className="flex gap-2">
          {rows.length === 0 && (
            <button
              type="button"
              onClick={async () => {
                for (const c of DEFAULT_COMMUNITY_ITEMS) await upsert(c);
                toast.success("Default community items loaded.");
              }}
              className="px-4 py-2 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold"
            >
              Load Defaults
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              setEditing({
                title: "",
                category: "vijayapura_event",
                description: "",
                featured: true,
                status: "published",
                order: rows.length + 1,
              })
            }
            className="px-4 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" /> Add Community Item
          </button>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!editing.title) return;
            await upsert({
              id: editing._id as Id<"community_items"> | undefined,
              title: editing.title.trim(),
              category: editing.category || "vijayapura_event",
              description: editing.description || "",
              location: editing.location || undefined,
              eventDate: editing.eventDate || undefined,
              externalUrl: editing.externalUrl || undefined,
              ctaLabel: editing.ctaLabel || "Explore",
              featured: Boolean(editing.featured),
              status: editing.status || "published",
              order: editing.order ?? rows.length + 1,
            });
            setEditing(null);
            toast.success("Community item saved.");
          }}
          className="bg-white rounded-2xl border border-[#E4E8F0] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Title"
            value={editing.title || ""}
            onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <select
            value={editing.category || "vijayapura_event"}
            onChange={(e) =>
              setEditing({
                ...editing,
                category: e.target.value as CommunityItemRecord["category"],
              })
            }
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          >
            <option value="whatsapp">WhatsApp Community</option>
            <option value="instagram">Instagram</option>
            <option value="vijayapura_event">Vijayapura Event</option>
            <option value="student_activity">Student Activity</option>
            <option value="upcoming_event">Upcoming Event</option>
          </select>
          <input
            placeholder="Location"
            value={editing.location || ""}
            onChange={(e) => setEditing({ ...editing, location: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            placeholder="External / Internal CTA URL"
            value={editing.externalUrl || ""}
            onChange={(e) => setEditing({ ...editing, externalUrl: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <textarea
            rows={3}
            placeholder="Description"
            value={editing.description || ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="md:col-span-2 p-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <div className="md:col-span-2 flex gap-2">
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold">
              Save
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-[#E4E8F0] text-xs font-semibold">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {rows.map((item) => (
          <div
            key={item._id}
            className="bg-white rounded-xl border border-[#E4E8F0] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 text-xs text-[#C99A2E] font-semibold uppercase">
                <Users className="h-4 w-4" /> {item.category.replace("_", " ")}
              </div>
              <h3 className="font-bold text-[#101828]">{item.title}</h3>
              <p className="text-xs text-[#667085]">{item.description}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(item)} className="p-2">
                <Edit3 className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => remove({ id: item._id })} className="p-2 text-red-500">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminHighlightsPage() {
  const months = useQuery(api.cmsDomain.listHighlightMonths, { includeDrafts: true }) ?? [];
  const items = useQuery(api.cmsDomain.listHighlights, { includeDrafts: true }) ?? [];
  const videos = useQuery(api.cmsMedia.listVideoAssets, { includeDrafts: true }) ?? [];
  const models3d = useQuery(api.cmsMedia.listModel3DAssets, { includeDrafts: true }) ?? [];

  const upsertMonth = useMutation(api.cmsDomain.upsertHighlightMonth);
  const deleteMonth = useMutation(api.cmsDomain.deleteHighlightMonth);
  const upsertHighlight = useMutation(api.cmsDomain.upsertHighlight);
  const deleteHighlight = useMutation(api.cmsDomain.deleteHighlight);
  const getUploadUrl = useMutation(api.cmsMedia.generateMediaUploadUrl);
  const createMediaAsset = useMutation(api.cmsMedia.createMediaAsset);

  const [monthForm, setMonthForm] = useState({
    monthName: "",
    year: new Date().getFullYear(),
    monthSlug: "",
    summary: "",
  });

  const [editingStoryId, setEditingStoryId] = useState<Id<"highlights_achievements"> | undefined>(
    undefined,
  );
  const [albumFolder, setAlbumFolder] = useState("highlights-album");
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [previewUrlMap, setPreviewUrlMap] = useState<Record<string, string>>({});

  const [storyForm, setStoryForm] = useState({
    title: "",
    slug: "",
    monthSlug: "",
    category: "Product Launch",
    summary: "",
    fullStory: "",
    location: "",
    eventDate: "",
    coverImage: "",
    gallery: [] as string[],
    videoAssetId: "",
    model3dAssetId: "",
    featured: true,
    showOnHomepage: true,
    status: "published" as "draft" | "published" | "archived",
  });

  const isImageFile = (file: File) =>
    file.type.startsWith("image/") ||
    /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(file.name);

  const uploadHighlightFiles = async (fileList: FileList | null, asCoverOnly = false) => {
    if (!fileList || fileList.length === 0) return;
    const validFiles = Array.from(fileList).filter(isImageFile);
    if (validFiles.length === 0) {
      toast.error("No image files found in selection.");
      return;
    }

    const folderTag =
      albumFolder.trim() || storyForm.slug.trim() || "highlights";

    try {
      const addedIds: string[] = [];
      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i];
        setUploadProgress(`Uploading ${i + 1} / ${validFiles.length}...`);
        const storageId = await uploadToConvex(file, () => getUploadUrl({}));
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrlMap((prev) => ({ ...prev, [storageId]: objectUrl }));

        await createMediaAsset({
          title: file.name,
          altText: storyForm.title || file.name,
          category: "Highlights",
          folder: folderTag,
          kind: "image",
          storageId: storageId as Id<"_storage">,
          url: storageId,
          mimeType: file.type || "image/png",
          sizeBytes: file.size,
        });

        addedIds.push(storageId);
      }

      if (asCoverOnly) {
        setStoryForm((prev) => ({ ...prev, coverImage: addedIds[0] }));
        toast.success("Cover photo uploaded.");
      } else {
        setStoryForm((prev) => ({
          ...prev,
          coverImage: prev.coverImage || addedIds[0],
          gallery: [...prev.gallery, ...addedIds],
        }));
        toast.success(
          `Uploaded ${addedIds.length} photo(s) into album "${folderTag}".`,
        );
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadProgress(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#101828]">
          Aibility Highlights — Monthly Achievements Manager
        </h1>
        <p className="text-sm text-[#667085] mt-1">
          Create dynamic month/year editions and publish verified milestones, photos, videos, and 3D models.
        </p>
      </div>

      {/* Create Month */}
      <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#C99A2E]" /> Dynamic Month Archives
        </h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!monthForm.monthName || !monthForm.monthSlug) return;
            await upsertMonth({
              monthName: monthForm.monthName.trim(),
              monthSlug: monthForm.monthSlug.trim().toLowerCase(),
              year: Number(monthForm.year),
              summary: monthForm.summary,
              featured: true,
              status: "published",
              order: months.length + 1,
            });
            setMonthForm({ monthName: "", year: new Date().getFullYear(), monthSlug: "", summary: "" });
            toast.success("Month edition created.");
          }}
          className="grid grid-cols-1 sm:grid-cols-12 gap-3"
        >
          <input
            required
            placeholder="Month Name (e.g. January)"
            value={monthForm.monthName}
            onChange={(e) => setMonthForm({ ...monthForm, monthName: e.target.value })}
            className="sm:col-span-3 h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            type="number"
            required
            value={monthForm.year}
            onChange={(e) => setMonthForm({ ...monthForm, year: Number(e.target.value) })}
            className="sm:col-span-2 h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            required
            placeholder="Slug (e.g. 2027-01)"
            value={monthForm.monthSlug}
            onChange={(e) => setMonthForm({ ...monthForm, monthSlug: e.target.value })}
            className="sm:col-span-2 h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            placeholder="Month theme summary"
            value={monthForm.summary}
            onChange={(e) => setMonthForm({ ...monthForm, summary: e.target.value })}
            className="sm:col-span-3 h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <button
            type="submit"
            className="sm:col-span-2 h-10 rounded-lg bg-[#101828] text-white text-xs font-semibold"
          >
            + Add Month
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {months.map((m) => (
            <div
              key={m._id}
              className="px-3 py-1.5 rounded-lg bg-[#F5F7FA] border border-[#E4E8F0] text-xs font-medium flex items-center gap-2"
            >
              <span>
                {m.monthName} {m.year} ({m.monthSlug})
              </span>
              <button
                type="button"
                onClick={() => deleteMonth({ id: m._id })}
                className="text-red-500 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Add Highlight Story */}
      <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#C99A2E]" /> Publish Highlight Story
        </h2>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!storyForm.title || !storyForm.slug || !storyForm.monthSlug) {
              toast.error("Title, slug, and month slug are required.");
              return;
            }
            await upsertHighlight({
              id: editingStoryId,
              slug: storyForm.slug.trim().toLowerCase(),
              monthSlug: storyForm.monthSlug,
              title: storyForm.title.trim(),
              summary: storyForm.summary,
              fullStory: storyForm.fullStory || storyForm.summary,
              category: storyForm.category,
              eventDate: storyForm.eventDate || undefined,
              location: storyForm.location || undefined,
              coverImage: storyForm.coverImage || storyForm.gallery[0] || undefined,
              gallery: storyForm.gallery,
              videoAssetId: storyForm.videoAssetId || undefined,
              model3dAssetId: storyForm.model3dAssetId || undefined,
              featured: storyForm.featured,
              showOnHomepage: storyForm.showOnHomepage,
              status: storyForm.status,
              order: items.length + 1,
            });
            setEditingStoryId(undefined);
            setStoryForm({
              title: "",
              slug: "",
              monthSlug: storyForm.monthSlug,
              category: "Product Launch",
              summary: "",
              fullStory: "",
              location: "",
              eventDate: "",
              coverImage: "",
              gallery: [],
              videoAssetId: "",
              model3dAssetId: "",
              featured: true,
              showOnHomepage: true,
              status: "published",
            });
            toast.success("Highlight achievement saved.");
          }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Achievement Title"
            value={storyForm.title}
            onChange={(e) => setStoryForm({ ...storyForm, title: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            required
            placeholder="URL Slug (e.g. campus-ai-workshop-vijayapura)"
            value={storyForm.slug}
            onChange={(e) => setStoryForm({ ...storyForm, slug: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <select
            required
            value={storyForm.monthSlug}
            onChange={(e) => setStoryForm({ ...storyForm, monthSlug: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          >
            <option value="">Select Month Edition...</option>
            {months.map((m) => (
              <option key={m._id} value={m.monthSlug}>
                {m.monthName} {m.year}
              </option>
            ))}
          </select>
          <input
            placeholder="Category (Product Launch / Campus Event / Hackathon...)"
            value={storyForm.category}
            onChange={(e) => setStoryForm({ ...storyForm, category: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            placeholder="Location (e.g. Vijayapura / Pune)"
            value={storyForm.location}
            onChange={(e) => setStoryForm({ ...storyForm, location: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            placeholder="Event Date Label"
            value={storyForm.eventDate}
            onChange={(e) => setStoryForm({ ...storyForm, eventDate: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <textarea
            rows={2}
            required
            placeholder="Short Summary"
            value={storyForm.summary}
            onChange={(e) => setStoryForm({ ...storyForm, summary: e.target.value })}
            className="md:col-span-2 p-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <textarea
            rows={3}
            placeholder="Full Story"
            value={storyForm.fullStory}
            onChange={(e) => setStoryForm({ ...storyForm, fullStory: e.target.value })}
            className="md:col-span-2 p-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <select
            value={storyForm.videoAssetId}
            onChange={(e) => setStoryForm({ ...storyForm, videoAssetId: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          >
            <option value="">Attach Video (Optional)...</option>
            {videos.map((v) => (
              <option key={v._id} value={v._id}>
                {v.title}
              </option>
            ))}
          </select>
          <select
            value={storyForm.model3dAssetId}
            onChange={(e) => setStoryForm({ ...storyForm, model3dAssetId: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          >
            <option value="">Attach 3D Model (Optional)...</option>
            {models3d.map((m) => (
              <option key={m._id} value={m._id}>
                {m.title}
              </option>
            ))}
          </select>

          {/* Photo, Folder & Gallery Uploader */}
          <div className="md:col-span-2 rounded-xl bg-[#F8FAFC] border border-[#E4E8F0] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#101828]">
                  Photos, Album Folder & Event Gallery
                </p>
                <p className="text-[11px] text-[#667085]">
                  Upload individual photos, select multiple files, or pick an entire local folder of event photos.
                </p>
              </div>
              {uploadProgress && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C99A2E]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {uploadProgress}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#475467] mb-1">
                  Media Library Folder Name
                </label>
                <input
                  type="text"
                  value={albumFolder}
                  onChange={(e) => setAlbumFolder(e.target.value)}
                  placeholder="e.g. codebharat-2-0"
                  className="w-full h-9 px-3 rounded-lg border border-[#E4E8F0] bg-white text-xs"
                />
              </div>

              <label className="flex items-center justify-center gap-2 h-9 mt-auto px-3 rounded-lg border border-[#CBD5E1] bg-white hover:border-[#C99A2E] text-xs font-semibold text-[#101828] cursor-pointer">
                <ImageIcon className="h-3.5 w-3.5 text-[#C99A2E]" />
                <span>Add Cover Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={Boolean(uploadProgress)}
                  onChange={(e) => uploadHighlightFiles(e.target.files, true)}
                  className="hidden"
                />
              </label>

              <div className="flex gap-2 mt-auto">
                <label className="flex-1 flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-lg border border-[#CBD5E1] bg-white hover:border-[#C99A2E] text-xs font-semibold text-[#101828] cursor-pointer">
                  <Plus className="h-3.5 w-3.5 text-[#C99A2E]" />
                  <span>Multi Photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={Boolean(uploadProgress)}
                    onChange={(e) => uploadHighlightFiles(e.target.files, false)}
                    className="hidden"
                  />
                </label>

                <label className="flex-1 flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-lg bg-[#101828] text-white hover:bg-[#17243A] text-xs font-semibold cursor-pointer">
                  <FolderOpen className="h-3.5 w-3.5 text-[#C99A2E]" />
                  <span>Upload Folder</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={Boolean(uploadProgress)}
                    {...({ webkitdirectory: "", directory: "" } as React.InputHTMLAttributes<HTMLInputElement>)}
                    onChange={(e) => uploadHighlightFiles(e.target.files, false)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {(storyForm.coverImage || storyForm.gallery.length > 0) && (
              <div className="space-y-2 pt-2 border-t border-[#E4E8F0]">
                <div className="text-[11px] font-medium text-[#475467]">
                  Selected Photos ({storyForm.gallery.length} in gallery
                  {storyForm.coverImage ? " · Cover set" : ""})
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {Array.from(
                    new Set(
                      [storyForm.coverImage, ...storyForm.gallery].filter(Boolean),
                    ),
                  ).map((photoKey) => {
                    const src = previewUrlMap[photoKey] || photoKey;
                    const isCover = storyForm.coverImage === photoKey;
                    return (
                      <div
                        key={photoKey}
                        className={`relative rounded-lg overflow-hidden border bg-white ${
                          isCover ? "border-[#C99A2E] ring-2 ring-[#C99A2E]/40" : "border-[#E4E8F0]"
                        }`}
                      >
                        <img
                          src={src}
                          alt="Highlight upload preview"
                          className="w-full h-16 object-cover"
                        />
                        <div className="flex items-center justify-between px-1.5 py-1 bg-white text-[10px]">
                          <button
                            type="button"
                            onClick={() =>
                              setStoryForm((prev) => ({ ...prev, coverImage: photoKey }))
                            }
                            className={`font-semibold ${
                              isCover ? "text-[#C99A2E]" : "text-[#475467] hover:text-[#101828]"
                            }`}
                          >
                            {isCover ? "Cover" : "Set Cover"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setStoryForm((prev) => ({
                                ...prev,
                                coverImage:
                                  prev.coverImage === photoKey ? "" : prev.coverImage,
                                gallery: prev.gallery.filter((g) => g !== photoKey),
                              }))
                            }
                            className="text-red-500 hover:text-red-700 font-bold"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <label className="flex items-center gap-2 text-xs font-medium pt-1">
              <input
                type="checkbox"
                checked={storyForm.showOnHomepage}
                onChange={(e) =>
                  setStoryForm({ ...storyForm, showOnHomepage: e.target.checked })
                }
              />
              Show on Homepage Highlights
            </label>
          </div>

          <div className="md:col-span-2 flex gap-2">
            <button
              type="submit"
              disabled={Boolean(uploadProgress)}
              className="flex-1 h-10 rounded-lg bg-[#101828] text-white text-xs font-semibold disabled:opacity-60"
            >
              {editingStoryId ? "Update Highlight Story" : "Publish Highlight Story"}
            </button>
            {editingStoryId && (
              <button
                type="button"
                onClick={() => {
                  setEditingStoryId(undefined);
                  setStoryForm({
                    title: "",
                    slug: "",
                    monthSlug: "",
                    category: "Product Launch",
                    summary: "",
                    fullStory: "",
                    location: "",
                    eventDate: "",
                    coverImage: "",
                    gallery: [],
                    videoAssetId: "",
                    model3dAssetId: "",
                    featured: true,
                    showOnHomepage: true,
                    status: "published",
                  });
                }}
                className="px-4 h-10 rounded-lg border border-[#E4E8F0] text-xs font-semibold"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item._id}
            className="bg-white rounded-xl border border-[#E4E8F0] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <span className="text-xs font-semibold text-[#C99A2E] uppercase">
                {item.category} · {item.monthSlug} · {item.status} · {item.gallery.length} gallery photo(s)
              </span>
              <h3 className="font-bold text-[#101828]">{item.title}</h3>
              <p className="text-xs text-[#667085]">{item.summary}</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setEditingStoryId(item._id);
                  setAlbumFolder(item.slug);
                  setStoryForm({
                    title: item.title,
                    slug: item.slug,
                    monthSlug: item.monthSlug,
                    category: item.category,
                    summary: item.summary,
                    fullStory: item.fullStory,
                    location: item.location || "",
                    eventDate: item.eventDate || "",
                    coverImage: item.coverImage || "",
                    gallery: item.gallery || [],
                    videoAssetId: item.videoAssetId || "",
                    model3dAssetId: item.model3dAssetId || "",
                    featured: item.featured,
                    showOnHomepage: item.showOnHomepage,
                    status: item.status,
                  });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="p-2 text-[#101828] hover:bg-[#F5F7FA] rounded"
                title="Edit Highlight Story"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => deleteHighlight({ id: item._id })}
                className="p-2 text-red-500 hover:bg-red-50 rounded"
                title="Delete Highlight Story"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminLeadershipPage() {
  const leaders =
    useQuery(api.cmsDomain.listLeadershipProfiles, { includeUnverified: true }) ?? [];
  const upsertLeader = useMutation(api.cmsDomain.upsertLeadershipProfile);
  const deleteLeader = useMutation(api.cmsDomain.deleteLeadershipProfile);
  const getUploadUrl = useMutation(api.cmsMedia.generateMediaUploadUrl);

  const [form, setForm] = useState({
    name: "",
    role: "",
    bio: "",
    credentials: "",
    linkedinUrl: "",
    photoUrl: "",
    verified: true,
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#101828]">Leadership & Credibility</h1>
          <p className="text-sm text-[#667085]">
            Only verified & published profiles display publicly on the website.
          </p>
        </div>
        {leaders.length === 0 && (
          <button
            type="button"
            onClick={async () => {
              for (const l of DEFAULT_LEADERSHIP) await upsertLeader(l);
              toast.success("Verified founder profile added.");
            }}
            className="px-4 py-2 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold"
          >
            Seed Verified Founder (Manjunath Hiremath)
          </button>
        )}
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!form.name || !form.role) return;
          await upsertLeader({
            name: form.name,
            role: form.role,
            bio: form.bio,
            credentials: form.credentials || undefined,
            linkedinUrl: form.linkedinUrl || undefined,
            photoUrl: form.photoUrl || undefined,
            featured: true,
            verified: form.verified,
            status: "published",
            order: leaders.length + 1,
          });
          setForm({
            name: "",
            role: "",
            bio: "",
            credentials: "",
            linkedinUrl: "",
            photoUrl: "",
            verified: true,
          });
          toast.success("Leadership profile saved.");
        }}
        className="bg-white rounded-2xl border border-[#E4E8F0] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <input
          required
          placeholder="Full Name (e.g. Co-Founder Name)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
        />
        <input
          required
          placeholder="Role (e.g. Co-Founder)"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
        />
        <input
          placeholder="Credentials"
          value={form.credentials}
          onChange={(e) => setForm({ ...form, credentials: e.target.value })}
          className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
        />
        <input
          placeholder="LinkedIn URL"
          value={form.linkedinUrl}
          onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
          className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
        />
        <textarea
          rows={2}
          placeholder="Bio"
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="md:col-span-2 p-3 rounded-lg border border-[#E4E8F0] text-sm"
        />
        <div className="md:col-span-2 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.verified}
              onChange={(e) => setForm({ ...form, verified: e.target.checked })}
            />
            Verified for public display
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const sid = await uploadToConvex(file, () => getUploadUrl({}));
              setForm((prev) => ({ ...prev, photoUrl: sid }));
              toast.success("Photo uploaded.");
            }}
            className="text-xs"
          />
        </div>
        <button
          type="submit"
          className="md:col-span-2 h-10 rounded-lg bg-[#101828] text-white text-xs font-semibold"
        >
          Save Profile
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {leaders.map((l) => (
          <div
            key={l._id}
            className="bg-white rounded-xl border border-[#E4E8F0] p-5 flex items-start justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C99A2E]">
                <Award className="h-4 w-4" /> {l.role} ·{" "}
                {l.verified ? "Verified" : "Unverified"}
              </div>
              <h3 className="font-bold text-[#101828]">{l.name}</h3>
              <p className="text-xs text-[#667085]">{l.bio}</p>
            </div>
            <button
              type="button"
              onClick={() => deleteLeader({ id: l._id })}
              className="p-2 text-red-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
