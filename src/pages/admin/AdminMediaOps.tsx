import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  Box,
  CheckCircle2,
  Copy,
  Film,
  Globe,
  Loader2,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { VideoPlayer } from "../../components/shared/VideoPlayer";
import { Model3DViewer } from "../../components/shared/Model3DViewer";
import type { Id } from "../../convex/_generated/dataModel";
import type { AdminRole } from "../../convex/schema";

export function AdminMediaLibraryPage() {
  const assets = useQuery(api.cmsMedia.listMediaAssets, {}) ?? [];
  const getUploadUrl = useMutation(api.cmsMedia.generateMediaUploadUrl);
  const createAsset = useMutation(api.cmsMedia.createMediaAsset);
  const deleteAsset = useMutation(api.cmsMedia.deleteMediaAsset);

  const [category, setCategory] = useState("General");
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const postUrl = await getUploadUrl({});
        const res = await fetch(postUrl, {
          method: "POST",
          headers: { "Content-Type": file.type || "image/png" },
          body: file,
        });
        const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
        await createAsset({
          title: title.trim() || file.name,
          altText: altText.trim() || file.name,
          category,
          folder: category.toLowerCase(),
          kind: file.type.startsWith("image/") ? "image" : "document",
          storageId,
          url: storageId,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
        });
      }
      setTitle("");
      setAltText("");
      toast.success("Media asset(s) uploaded to Convex Storage.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#101828]">Media Library</h1>
        <p className="text-sm text-[#667085] mt-1">
          Central image & document asset storage with usage-reference protection before deletion.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            placeholder="Asset title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <input
            placeholder="Alt text for accessibility"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          >
            <option value="General">General</option>
            <option value="Products">Products</option>
            <option value="Programs">Programs</option>
            <option value="Colleges">Colleges / Events</option>
            <option value="Highlights">Highlights</option>
            <option value="Leadership">Leadership</option>
          </select>
        </div>

        <label className="flex items-center justify-center gap-2 border-2 border-dashed border-[#CBD5E1] rounded-xl p-6 cursor-pointer hover:border-[#C99A2E] text-sm text-[#475467]">
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#C99A2E]" />
          ) : (
            <Upload className="h-5 w-5 text-[#C99A2E]" />
          )}
          <span>Click to select images to upload into Convex Storage</span>
          <input
            type="file"
            accept="image/*,.pdf"
            multiple
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {assets.map((asset) => (
          <div
            key={asset._id}
            className="bg-white rounded-xl border border-[#E4E8F0] overflow-hidden flex flex-col justify-between"
          >
            <div className="aspect-video bg-[#F5F7FA] overflow-hidden">
              {asset.kind === "image" ? (
                <img
                  src={asset.resolvedUrl}
                  alt={asset.altText || asset.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#667085]">
                  {asset.mimeType}
                </div>
              )}
            </div>
            <div className="p-3.5 space-y-2">
              <div className="text-xs font-semibold text-[#101828] truncate">
                {asset.title}
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#667085]">
                <span>{asset.category}</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(asset.resolvedUrl);
                      toast.success("Copied URL to clipboard.");
                    }}
                    className="p-1 hover:text-[#101828]"
                    title="Copy URL"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await deleteAsset({ id: asset._id, force: false });
                      if (!res.deleted && res.references.length > 0) {
                        if (
                          confirm(
                            `In use by: ${res.references.join(", ")}. Delete anyway?`,
                          )
                        ) {
                          await deleteAsset({ id: asset._id, force: true });
                        }
                      } else {
                        toast.success("Deleted.");
                      }
                    }}
                    className="p-1 text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminVideos3DPage() {
  const videos = useQuery(api.cmsMedia.listVideoAssets, { includeDrafts: true }) ?? [];
  const models = useQuery(api.cmsMedia.listModel3DAssets, { includeDrafts: true }) ?? [];
  const getUploadUrl = useMutation(api.cmsMedia.generateMediaUploadUrl);
  const upsertVideo = useMutation(api.cmsMedia.upsertVideoAsset);
  const deleteVideo = useMutation(api.cmsMedia.deleteVideoAsset);
  const upsertModel = useMutation(api.cmsMedia.upsertModel3DAsset);
  const deleteModel = useMutation(api.cmsMedia.deleteModel3DAsset);

  const [videoUploading, setVideoUploading] = useState(false);
  const [videoFileName, setVideoFileName] = useState("");
  const [modelUploading, setModelUploading] = useState(false);
  const [modelFileName, setModelFileName] = useState("");

  const [vForm, setVForm] = useState({
    title: "",
    description: "",
    sourceType: "youtube" as "upload" | "youtube" | "vimeo" | "external",
    externalUrl: "",
    storageId: "" as string,
    thumbnailUrl: "",
    category: "Community",
  });

  const [mForm, setMForm] = useState({
    title: "",
    description: "",
    sourceType: "glb_upload" as "glb_upload" | "gltf_upload" | "external_url" | "sketchfab",
    modelUrl: "",
    embedUrl: "",
    storageId: "" as string,
    posterImage: "",
    autoRotate: true,
    enableZoom: true,
    allowFullscreen: true,
    displaySize: "standard" as "compact" | "standard" | "wide" | "showcase",
  });

  const uploadBinary = async (file: File) => {
    const postUrl = await getUploadUrl({});
    const res = await fetch(postUrl, {
      method: "POST",
      headers: { "Content-Type": file.type || "application/octet-stream" },
      body: file,
    });
    if (!res.ok) throw new Error("Storage upload failed");
    const { storageId } = (await res.json()) as { storageId: string };
    return storageId;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#101828]">
          Video & Interactive 3D Model Manager
        </h1>
        <p className="text-sm text-[#667085] mt-1">
          Upload MP4 videos, add YouTube/Vimeo links, or manage interactive GLB/GLTF & Sketchfab 3D showcases.
        </p>
      </div>

      {/* Video Upload & Management */}
      <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-5">
        <h2 className="text-base font-bold flex items-center gap-2">
          <Film className="h-4 w-4 text-[#C99A2E]" /> Add Video Asset
        </h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!vForm.title.trim()) return;
            if (videoUploading) {
              toast.info("Please wait for video upload to finish.");
              return;
            }
            if (vForm.sourceType === "upload" && !vForm.storageId) {
              toast.error("Please select an MP4/WebM file and wait for upload before saving.");
              return;
            }
            if (vForm.sourceType !== "upload" && !vForm.externalUrl.trim()) {
              toast.error("Please enter a valid video URL.");
              return;
            }
            try {
              await upsertVideo({
                title: vForm.title.trim(),
                description: vForm.description || undefined,
                sourceType: vForm.sourceType,
                storageId: vForm.storageId ? (vForm.storageId as Id<"_storage">) : undefined,
                externalUrl: vForm.externalUrl.trim() || undefined,
                thumbnailUrl: vForm.thumbnailUrl.trim() || undefined,
                category: vForm.category,
                autoplayMuted: false,
                loop: false,
                controls: true,
                status: "published",
              });
              setVForm({
                title: "",
                description: "",
                sourceType: "youtube",
                externalUrl: "",
                storageId: "",
                thumbnailUrl: "",
                category: "Community",
              });
              setVideoFileName("");
              toast.success("Video asset published.");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed to save video.");
            }
          }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Video Title"
            value={vForm.title}
            onChange={(e) => setVForm({ ...vForm, title: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <select
            value={vForm.sourceType}
            onChange={(e) =>
              setVForm({
                ...vForm,
                sourceType: e.target.value as typeof vForm.sourceType,
              })
            }
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          >
            <option value="youtube">YouTube URL</option>
            <option value="vimeo">Vimeo URL</option>
            <option value="upload">Upload MP4 to Convex Storage</option>
            <option value="external">Approved External MP4 URL</option>
          </select>

          {vForm.sourceType === "upload" ? (
            <div className="md:col-span-2 p-4 rounded-xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  disabled={videoUploading}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setVideoUploading(true);
                    setVideoFileName(f.name);
                    try {
                      const sid = await uploadBinary(f);
                      setVForm((p) => ({ ...p, storageId: sid }));
                      toast.success("MP4 video uploaded and ready to save.");
                    } catch (err) {
                      setVideoFileName("");
                      toast.error(err instanceof Error ? err.message : "Video upload failed.");
                    } finally {
                      setVideoUploading(false);
                    }
                  }}
                  className="text-xs"
                />
                {videoUploading && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C99A2E]">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading {videoFileName}...
                  </span>
                )}
                {!videoUploading && vForm.storageId && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Ready: {videoFileName}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <input
              required
              placeholder="Video URL (YouTube, Vimeo, or MP4 HTTPS URL)"
              value={vForm.externalUrl}
              onChange={(e) => setVForm({ ...vForm, externalUrl: e.target.value })}
              className="md:col-span-2 h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
          )}

          <input
            placeholder="Short Video Description"
            value={vForm.description}
            onChange={(e) => setVForm({ ...vForm, description: e.target.value })}
            className="md:col-span-2 h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <button
            type="submit"
            disabled={videoUploading}
            className="md:col-span-2 h-10 rounded-lg bg-[#101828] text-white text-xs font-semibold disabled:opacity-60"
          >
            {videoUploading ? "Uploading Video File..." : "Save Video Asset"}
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {videos.map((v) => (
            <div key={v._id} className="space-y-2">
              <VideoPlayer
                title={v.title}
                description={v.description}
                sourceType={v.sourceType}
                videoUrl={v.resolvedVideoUrl}
                thumbnailUrl={v.resolvedThumbnailUrl}
              />
              <div className="flex justify-between items-center text-xs text-[#667085]">
                <span>ID: {v._id}</span>
                <button
                  type="button"
                  onClick={() => deleteVideo({ id: v._id })}
                  className="text-red-500 hover:underline"
                >
                  Delete Video
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3D Model Support */}
      <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-5">
        <h2 className="text-base font-bold flex items-center gap-2">
          <Box className="h-4 w-4 text-[#C99A2E]" /> Interactive 3D Models (GLB / GLTF / Sketchfab)
        </h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!mForm.title.trim()) return;
            if (modelUploading) {
              toast.info("Please wait for 3D model upload to finish.");
              return;
            }
            if (
              (mForm.sourceType === "glb_upload" || mForm.sourceType === "gltf_upload") &&
              !mForm.storageId
            ) {
              toast.error("Please upload a .glb or .gltf file first.");
              return;
            }
            try {
              await upsertModel({
                title: mForm.title.trim(),
                description: mForm.description || undefined,
                sourceType: mForm.sourceType,
                storageId: mForm.storageId ? (mForm.storageId as Id<"_storage">) : undefined,
                modelUrl: mForm.modelUrl || undefined,
                embedUrl: mForm.embedUrl || undefined,
                posterImage: mForm.posterImage || undefined,
                autoRotate: mForm.autoRotate,
                enableZoom: mForm.enableZoom,
                allowFullscreen: mForm.allowFullscreen,
                displaySize: mForm.displaySize,
                status: "published",
              });
              setModelFileName("");
              toast.success("3D Model asset saved.");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed to save 3D model.");
            }
          }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="3D Model Title"
            value={mForm.title}
            onChange={(e) => setMForm({ ...mForm, title: e.target.value })}
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          />
          <select
            value={mForm.sourceType}
            onChange={(e) =>
              setMForm({
                ...mForm,
                sourceType: e.target.value as typeof mForm.sourceType,
              })
            }
            className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
          >
            <option value="glb_upload">Upload .GLB File</option>
            <option value="gltf_upload">Upload .GLTF File</option>
            <option value="external_url">Approved HTTPS GLB/GLTF URL</option>
            <option value="sketchfab">Sketchfab Embed URL</option>
          </select>

          {(mForm.sourceType === "glb_upload" || mForm.sourceType === "gltf_upload") ? (
            <div className="md:col-span-2 p-4 rounded-xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] flex flex-wrap items-center justify-between gap-3">
              <input
                type="file"
                accept=".glb,.gltf"
                disabled={modelUploading}
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setModelUploading(true);
                  setModelFileName(f.name);
                  try {
                    const sid = await uploadBinary(f);
                    setMForm((p) => ({ ...p, storageId: sid }));
                    toast.success("3D asset uploaded and ready to save.");
                  } catch (err) {
                    setModelFileName("");
                    toast.error(err instanceof Error ? err.message : "3D upload failed.");
                  } finally {
                    setModelUploading(false);
                  }
                }}
                className="text-xs"
              />
              {modelUploading && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C99A2E]">
                  <Loader2 className="h-4 w-4 animate-spin" /> Uploading {modelFileName}...
                </span>
              )}
              {!modelUploading && mForm.storageId && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" /> Ready: {modelFileName}
                </span>
              )}
            </div>
          ) : mForm.sourceType === "sketchfab" ? (
            <input
              placeholder="https://sketchfab.com/models/.../embed"
              value={mForm.embedUrl}
              onChange={(e) => setMForm({ ...mForm, embedUrl: e.target.value })}
              className="md:col-span-2 h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
          ) : (
            <input
              placeholder="https://...glb"
              value={mForm.modelUrl}
              onChange={(e) => setMForm({ ...mForm, modelUrl: e.target.value })}
              className="md:col-span-2 h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
            />
          )}

          <div className="md:col-span-2 flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={mForm.autoRotate}
                onChange={(e) => setMForm({ ...mForm, autoRotate: e.target.checked })}
              />
              Auto-Rotate
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={mForm.enableZoom}
                onChange={(e) => setMForm({ ...mForm, enableZoom: e.target.checked })}
              />
              Allow Zoom
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={mForm.allowFullscreen}
                onChange={(e) =>
                  setMForm({ ...mForm, allowFullscreen: e.target.checked })
                }
              />
              Fullscreen
            </label>
          </div>
          <button
            type="submit"
            disabled={modelUploading}
            className="md:col-span-2 h-10 rounded-lg bg-[#101828] text-white text-xs font-semibold disabled:opacity-60"
          >
            {modelUploading ? "Uploading 3D Model..." : "Save 3D Model Asset"}
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {models.map((m) => (
            <div key={m._id} className="space-y-2">
              <Model3DViewer
                title={m.title}
                description={m.description}
                sourceType={m.sourceType}
                modelUrl={m.resolvedModelUrl}
                embedUrl={m.embedUrl}
                posterImage={m.resolvedPosterUrl}
                autoRotate={m.autoRotate}
                enableZoom={m.enableZoom}
                allowFullscreen={m.allowFullscreen}
                displaySize={m.displaySize}
              />
              <div className="flex justify-between items-center text-xs text-[#667085]">
                <span>ID: {m._id}</span>
                <button
                  type="button"
                  onClick={() => deleteModel({ id: m._id })}
                  className="text-red-500 hover:underline"
                >
                  Delete Model
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminSeoPage() {
  const rows = useQuery(api.cmsBuilder.listSeoMetadata) ?? [];
  const upsert = useMutation(api.cmsBuilder.upsertSeoMetadata);
  const [form, setForm] = useState({
    route: "/",
    pageTitle: "",
    metaDescription: "",
    keywords: "",
    canonicalUrl: "https://aibility.co.in/",
    noIndex: false,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#101828]">SEO Metadata Manager</h1>
        <p className="text-sm text-[#667085]">Configure per-route titles, descriptions, canonical URLs & indexing.</p>
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await upsert(form);
          toast.success(`SEO metadata saved for ${form.route}`);
        }}
        className="bg-white rounded-2xl border border-[#E4E8F0] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <input
          required
          placeholder="Route (e.g. /, /products, /programs, /for-colleges)"
          value={form.route}
          onChange={(e) => setForm({ ...form, route: e.target.value })}
          className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
        />
        <input
          required
          placeholder="Meta Page Title"
          value={form.pageTitle}
          onChange={(e) => setForm({ ...form, pageTitle: e.target.value })}
          className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
        />
        <textarea
          rows={2}
          required
          placeholder="Meta Description"
          value={form.metaDescription}
          onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
          className="md:col-span-2 p-3 rounded-lg border border-[#E4E8F0] text-sm"
        />
        <input
          placeholder="Keywords"
          value={form.keywords}
          onChange={(e) => setForm({ ...form, keywords: e.target.value })}
          className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
        />
        <input
          placeholder="Canonical URL"
          value={form.canonicalUrl}
          onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
          className="h-10 px-3 rounded-lg border border-[#E4E8F0] text-sm"
        />
        <button
          type="submit"
          className="md:col-span-2 h-10 rounded-lg bg-[#101828] text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
        >
          <Globe className="h-4 w-4 text-[#C99A2E]" /> Save SEO Configuration
        </button>
      </form>

      <div className="space-y-2">
        {rows.map((r) => (
          <div
            key={r._id}
            onClick={() =>
              setForm({
                route: r.route,
                pageTitle: r.pageTitle,
                metaDescription: r.metaDescription,
                keywords: r.keywords || "",
                canonicalUrl: r.canonicalUrl || "",
                noIndex: r.noIndex,
              })
            }
            className="bg-white rounded-xl border border-[#E4E8F0] p-4 cursor-pointer hover:border-[#C99A2E]"
          >
            <div className="text-xs font-mono text-[#C99A2E] font-semibold">{r.route}</div>
            <div className="font-bold text-sm text-[#101828]">{r.pageTitle}</div>
            <div className="text-xs text-[#667085]">{r.metaDescription}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminRbacAuditPage() {
  const users = useQuery(api.cmsBuilder.listAdminUsers) ?? [];
  const logs = useQuery(api.cmsBuilder.listAuditLogs, { limit: 60 }) ?? [];
  const setRole = useMutation(api.cmsBuilder.setUserAdminRole);
  const toggleActive = useMutation(api.cmsBuilder.toggleUserActive);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#101828]">
          Admin RBAC & Audit Logs
        </h1>
        <p className="text-sm text-[#667085] mt-1">
          Backend-enforced role permissions (Super Admin, Content Admin, Media Manager, Viewer) and full mutation audit history.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#C99A2E]" /> Authorised Admin Users
        </h2>
        <div className="space-y-2.5">
          {users.map((u) => (
            <div
              key={u._id}
              className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E4E8F0] flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-bold text-[#101828]">
                  {u.email || u.name || u._id}
                </div>
                <div className="text-xs text-[#667085]">
                  Role: {u.adminRole || "super_admin"} · {u.isActive ? "Active" : "Suspended"}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={u.adminRole || "super_admin"}
                  onChange={async (e) => {
                    try {
                      await setRole({
                        userId: u._id,
                        adminRole: e.target.value as AdminRole,
                      });
                      toast.success("Role updated.");
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : "Permission denied");
                    }
                  }}
                  className="h-9 px-2.5 rounded-lg border border-[#E4E8F0] text-xs bg-white"
                >
                  <option value="super_admin">Super Admin</option>
                  <option value="content_admin">Content Admin</option>
                  <option value="media_manager">Media Manager</option>
                  <option value="viewer">Viewer (Read-only)</option>
                </select>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await toggleActive({ userId: u._id, isActive: !u.isActive });
                      toast.success("Account status updated.");
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : "Failed");
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#E4E8F0] bg-white text-xs font-semibold"
                >
                  {u.isActive ? "Suspend" : "Activate"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 space-y-4">
        <h2 className="text-base font-bold">Recent Audit Logs</h2>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {logs.map((log) => (
            <div
              key={log._id}
              className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E4E8F0] text-xs flex flex-wrap justify-between gap-2"
            >
              <div>
                <span className="font-mono font-bold text-[#C99A2E]">{log.action}</span>{" "}
                <span className="text-[#101828] font-medium">{log.summary}</span>
                <div className="text-[11px] text-[#667085] mt-0.5">
                  Actor: {log.actorEmail || log.actorUserId || "System"} ({log.actorRole})
                </div>
              </div>
              <span className="text-[11px] text-[#667085]">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
