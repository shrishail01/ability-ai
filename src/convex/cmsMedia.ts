import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  isAllowed3DHost,
  isAllowedExternalUrl,
  logAudit,
  requireAdminActor,
  resolveStorageOrUrl,
} from "./rbac";

export const generateMediaUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdminActor(ctx, "media_write");
    return await ctx.storage.generateUploadUrl();
  },
});

// ==================== MEDIA LIBRARY ====================

export const listMediaAssets = query({
  args: { category: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const items = args.category
      ? await ctx.db
          .query("media_assets")
          .withIndex("by_category", (q) => q.eq("category", args.category!))
          .collect()
      : await ctx.db.query("media_assets").collect();

    const sorted = items.sort((a, b) => b.createdAt - a.createdAt);
    return await Promise.all(
      sorted.map(async (item) => ({
        ...item,
        resolvedUrl: item.storageId
          ? (await ctx.storage.getUrl(item.storageId)) || item.url
          : item.url,
      })),
    );
  },
});

export const createMediaAsset = mutation({
  args: {
    title: v.string(),
    altText: v.optional(v.string()),
    category: v.string(),
    folder: v.string(),
    kind: v.union(v.literal("image"), v.literal("document"), v.literal("other")),
    storageId: v.optional(v.id("_storage")),
    url: v.string(),
    mimeType: v.string(),
    sizeBytes: v.optional(v.number()),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "media_write");
    const now = Date.now();
    let finalUrl = args.url;
    if (args.storageId && !finalUrl) {
      finalUrl = (await ctx.storage.getUrl(args.storageId)) || args.storageId;
    }

    const id = await ctx.db.insert("media_assets", {
      ...args,
      url: finalUrl,
      uploadedBy: actor.user.email ?? actor.userId,
      createdAt: now,
      updatedAt: now,
    });

    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "media.uploaded",
      targetType: "media_assets",
      targetId: id,
      summary: `Uploaded media asset '${args.title}' (${args.category})`,
    });
    return id;
  },
});

export const updateMediaAsset = mutation({
  args: {
    id: v.id("media_assets"),
    title: v.optional(v.string()),
    altText: v.optional(v.string()),
    category: v.optional(v.string()),
    folder: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "media_write");
    const { id, ...fields } = args;
    await ctx.db.patch(id, { ...fields, updatedAt: Date.now() });
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "media.updated",
      targetType: "media_assets",
      targetId: id,
      summary: `Updated metadata for media ${id}`,
    });
  },
});

export const deleteMediaAsset = mutation({
  args: {
    id: v.id("media_assets"),
    force: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "media_write");
    const asset = await ctx.db.get(args.id);
    if (!asset) return { deleted: false, references: [] };

    const needles = [asset.url, asset.storageId ?? ""].filter(Boolean);
    const references: string[] = [];

    if (!args.force && needles.length > 0) {
      const [products, programs, highlights] = await Promise.all([
        ctx.db.query("products").collect(),
        ctx.db.query("programs").collect(),
        ctx.db.query("highlights_achievements").collect(),
      ]);

      for (const p of products) {
        if (
          needles.some(
            (n) =>
              p.coverImage === n || p.logoUrl === n || p.screenshots.includes(n),
          )
        ) {
          references.push(`Product: ${p.name}`);
        }
      }
      for (const pr of programs) {
        if (needles.some((n) => pr.coverImage === n || pr.gallery.includes(n))) {
          references.push(`Program: ${pr.name}`);
        }
      }
      for (const h of highlights) {
        if (needles.some((n) => h.coverImage === n || h.gallery.includes(n))) {
          references.push(`Highlight: ${h.title}`);
        }
      }
    }

    if (references.length > 0 && !args.force) {
      return { deleted: false, references };
    }

    if (asset.storageId) {
      try {
        await ctx.storage.delete(asset.storageId);
      } catch {
        // Ignore missing blob
      }
    }
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "media.deleted",
      targetType: "media_assets",
      targetId: args.id,
      summary: `Deleted media asset '${asset.title}'`,
    });
    return { deleted: true, references: [] };
  },
});

// ==================== VIDEO ASSETS ====================

export const listVideoAssets = query({
  args: { includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const items = await ctx.db.query("video_assets").collect();
    const filtered = items
      .filter((i) => (args.includeDrafts ? true : i.status === "published"))
      .sort((a, b) => b.createdAt - a.createdAt);

    return await Promise.all(
      filtered.map(async (item) => ({
        ...item,
        resolvedVideoUrl: item.storageId
          ? (await ctx.storage.getUrl(item.storageId)) || item.externalUrl || ""
          : item.externalUrl || "",
        resolvedThumbnailUrl: await resolveStorageOrUrl(ctx, item.thumbnailUrl),
      })),
    );
  },
});

export const getVideoAsset = query({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const normalizedId = ctx.db.normalizeId("video_assets", args.id);
    if (!normalizedId) return null;
    const item = await ctx.db.get(normalizedId);
    if (!item) return null;
    return {
      ...item,
      resolvedVideoUrl: item.storageId
        ? (await ctx.storage.getUrl(item.storageId)) || item.externalUrl || ""
        : item.externalUrl || "",
      resolvedThumbnailUrl: await resolveStorageOrUrl(ctx, item.thumbnailUrl),
    };
  },
});

export const upsertVideoAsset = mutation({
  args: {
    id: v.optional(v.id("video_assets")),
    title: v.string(),
    description: v.optional(v.string()),
    sourceType: v.union(
      v.literal("upload"),
      v.literal("youtube"),
      v.literal("vimeo"),
      v.literal("external"),
    ),
    storageId: v.optional(v.id("_storage")),
    externalUrl: v.optional(v.string()),
    thumbnailUrl: v.optional(v.string()),
    captionsUrl: v.optional(v.string()),
    durationLabel: v.optional(v.string()),
    category: v.string(),
    autoplayMuted: v.boolean(),
    loop: v.boolean(),
    controls: v.boolean(),
    status: v.union(v.literal("draft"), v.literal("published")),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "media_write");
    if (args.externalUrl && !isAllowedExternalUrl(args.externalUrl)) {
      throw new Error("Video external URL must use valid http/https protocol.");
    }
    const now = Date.now();
    const { id, ...fields } = args;
    const payload = {
      ...fields,
      uploadedBy: actor.user.email ?? actor.userId,
      updatedAt: now,
    };
    const resultId = id
      ? (await ctx.db.patch(id, payload), id)
      : await ctx.db.insert("video_assets", { ...payload, createdAt: now });

    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: id ? "video.updated" : "video.created",
      targetType: "video_assets",
      targetId: resultId,
      summary: `${id ? "Updated" : "Created"} video '${args.title}'`,
    });
    return resultId;
  },
});

export const deleteVideoAsset = mutation({
  args: { id: v.id("video_assets") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "media_write");
    const doc = await ctx.db.get(args.id);
    if (!doc) return;
    if (doc.storageId) {
      try {
        await ctx.storage.delete(doc.storageId);
      } catch {
        // ignore missing blob
      }
    }
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "video.deleted",
      targetType: "video_assets",
      targetId: args.id,
      summary: `Deleted video '${doc.title}'`,
    });
  },
});

// ==================== 3D MODEL ASSETS ====================

export const listModel3DAssets = query({
  args: { includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const items = await ctx.db.query("model_3d_assets").collect();
    const filtered = items
      .filter((m) => (args.includeDrafts ? true : m.status === "published"))
      .sort((a, b) => b.createdAt - a.createdAt);

    return await Promise.all(
      filtered.map(async (m) => ({
        ...m,
        resolvedModelUrl: m.storageId
          ? (await ctx.storage.getUrl(m.storageId)) || m.modelUrl || ""
          : m.modelUrl || "",
        resolvedPosterUrl: await resolveStorageOrUrl(ctx, m.posterImage),
      })),
    );
  },
});

export const getModel3DAsset = query({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const normalizedId = ctx.db.normalizeId("model_3d_assets", args.id);
    if (!normalizedId) return null;
    const m = await ctx.db.get(normalizedId);
    if (!m) return null;
    return {
      ...m,
      resolvedModelUrl: m.storageId
        ? (await ctx.storage.getUrl(m.storageId)) || m.modelUrl || ""
        : m.modelUrl || "",
      resolvedPosterUrl: await resolveStorageOrUrl(ctx, m.posterImage),
    };
  },
});

export const upsertModel3DAsset = mutation({
  args: {
    id: v.optional(v.id("model_3d_assets")),
    title: v.string(),
    description: v.optional(v.string()),
    sourceType: v.union(
      v.literal("glb_upload"),
      v.literal("gltf_upload"),
      v.literal("external_url"),
      v.literal("sketchfab"),
    ),
    storageId: v.optional(v.id("_storage")),
    modelUrl: v.optional(v.string()),
    embedUrl: v.optional(v.string()),
    posterImage: v.optional(v.string()),
    autoRotate: v.boolean(),
    enableZoom: v.boolean(),
    allowFullscreen: v.boolean(),
    displaySize: v.union(
      v.literal("compact"),
      v.literal("standard"),
      v.literal("wide"),
      v.literal("showcase"),
    ),
    fallbackText: v.optional(v.string()),
    status: v.union(v.literal("draft"), v.literal("published")),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "media_write");
    if (args.sourceType === "external_url" && args.modelUrl && !isAllowed3DHost(args.modelUrl)) {
      throw new Error(
        "External 3D model URL must use HTTPS on an approved host (or upload GLB/GLTF directly).",
      );
    }
    if (args.sourceType === "sketchfab" && args.embedUrl && !isAllowed3DHost(args.embedUrl)) {
      throw new Error("Sketchfab embed URL must use https://sketchfab.com/...");
    }

    const now = Date.now();
    const { id, ...fields } = args;
    const payload = {
      ...fields,
      uploadedBy: actor.user.email ?? actor.userId,
      updatedAt: now,
    };
    const resultId = id
      ? (await ctx.db.patch(id, payload), id)
      : await ctx.db.insert("model_3d_assets", { ...payload, createdAt: now });

    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: id ? "model3d.updated" : "model3d.created",
      targetType: "model_3d_assets",
      targetId: resultId,
      summary: `${id ? "Updated" : "Created"} 3D model asset '${args.title}'`,
    });
    return resultId;
  },
});

export const deleteModel3DAsset = mutation({
  args: { id: v.id("model_3d_assets") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "media_write");
    const doc = await ctx.db.get(args.id);
    if (!doc) return;
    if (doc.storageId) {
      try {
        await ctx.storage.delete(doc.storageId);
      } catch {
        // ignore
      }
    }
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "model3d.deleted",
      targetType: "model_3d_assets",
      targetId: args.id,
      summary: `Deleted 3D model '${doc.title}'`,
    });
  },
});
