import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { logAudit, requireAdminActor, resolveEffectiveAdminRole } from "./rbac";
import { adminRoleValidator } from "./schema";
import { getAuthUserId } from "@convex-dev/auth/server";

const publishStatus = v.union(
  v.literal("draft"),
  v.literal("published"),
  v.literal("archived"),
);

// ==================== CURRENT ADMIN ACTOR & RBAC ====================

export const getCurrentAdminActor = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get(userId);
    if (!user) return null;
    const effectiveRole = resolveEffectiveAdminRole(user);
    return {
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      adminRole: effectiveRole,
      isActive: user.isActive ?? true,
    };
  },
});

export const listAdminUsers = query({
  args: {},
  handler: async (ctx) => {
    await requireAdminActor(ctx, "read");
    const users = await ctx.db.query("users").collect();
    return users
      .filter((u) => u.role === "admin" || Boolean(u.adminRole))
      .map((u) => ({
        _id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        adminRole: resolveEffectiveAdminRole(u),
        isActive: u.isActive ?? true,
        lastLoginAt: u.lastLoginAt,
      }));
  },
});

export const setUserAdminRole = mutation({
  args: {
    userId: v.id("users"),
    adminRole: adminRoleValidator,
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "rbac_manage");
    const target = await ctx.db.get(args.userId);
    if (!target) throw new Error("Target user not found");

    await ctx.db.patch(args.userId, {
      role: "admin",
      adminRole: args.adminRole,
      isActive: args.isActive ?? target.isActive ?? true,
    });

    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "rbac.role_updated",
      targetType: "users",
      targetId: args.userId,
      summary: `Set ${target.email || args.userId} role to ${args.adminRole}`,
    });
  },
});

export const toggleUserActive = mutation({
  args: {
    userId: v.id("users"),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "rbac_manage");
    if (args.userId === actor.userId && !args.isActive) {
      throw new Error("You cannot deactivate your own active admin account.");
    }
    const target = await ctx.db.get(args.userId);
    if (!target) throw new Error("Target user not found");
    await ctx.db.patch(args.userId, { isActive: args.isActive });

    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: args.isActive ? "rbac.user_enabled" : "rbac.user_disabled",
      targetType: "users",
      targetId: args.userId,
      summary: `${args.isActive ? "Enabled" : "Disabled"} admin user ${target.email || args.userId}`,
    });
  },
});

// ==================== PAGES & SECTIONS ====================

export const listPages = query({
  args: { includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const all = await ctx.db.query("pages").collect();
    const sorted = all.sort((a, b) => a.order - b.order);
    if (args.includeDrafts) return sorted;
    return sorted.filter((p) => p.status === "published");
  },
});

export const getPageBySlug = query({
  args: { slug: v.string(), includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const page = await ctx.db
      .query("pages")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
    if (!page) return null;
    if (!args.includeDrafts && page.status !== "published") return null;

    const sections = await ctx.db
      .query("page_sections")
      .withIndex("by_pageSlug", (q) => q.eq("pageSlug", args.slug))
      .collect();

    const filteredSections = sections
      .filter((s) => (args.includeDrafts ? true : s.visible && !s.isDraft))
      .sort((a, b) => a.order - b.order);

    const blocks = await ctx.db
      .query("content_blocks")
      .withIndex("by_pageSlug", (q) => q.eq("pageSlug", args.slug))
      .collect();

    return {
      page,
      sections: filteredSections,
      blocks: blocks.sort((a, b) => a.order - b.order),
    };
  },
});

export const upsertPage = mutation({
  args: {
    id: v.optional(v.id("pages")),
    slug: v.string(),
    title: v.string(),
    route: v.string(),
    metaTitle: v.optional(v.string()),
    metaDescription: v.optional(v.string()),
    canonicalUrl: v.optional(v.string()),
    ogImage: v.optional(v.string()),
    isSystemPage: v.boolean(),
    showInNav: v.boolean(),
    layoutPreset: v.string(),
    status: publishStatus,
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, args.status === "published" ? "publish" : "content_write");
    const { id, ...fields } = args;
    const payload = {
      ...fields,
      updatedAt: Date.now(),
      updatedBy: actor.user.email ?? actor.userId,
    };

    if (id) {
      await ctx.db.patch(id, payload);
      await logAudit(ctx, {
        actorUserId: actor.userId,
        actorEmail: actor.user.email,
        actorRole: actor.effectiveRole,
        action: "page.updated",
        targetType: "pages",
        targetId: id,
        summary: `Updated page ${args.title} (${args.route})`,
      });
      return id;
    }

    const existing = await ctx.db
      .query("pages")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }

    const createdId = await ctx.db.insert("pages", payload);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "page.created",
      targetType: "pages",
      targetId: createdId,
      summary: `Created page ${args.title} (${args.route})`,
    });
    return createdId;
  },
});

export const deletePage = mutation({
  args: { id: v.id("pages") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "publish");
    const page = await ctx.db.get(args.id);
    if (!page) throw new Error("Page not found");
    if (page.isSystemPage) {
      throw new Error("System pages cannot be deleted; hide or set to draft instead.");
    }
    const sections = await ctx.db
      .query("page_sections")
      .withIndex("by_pageSlug", (q) => q.eq("pageSlug", page.slug))
      .collect();
    for (const s of sections) {
      await ctx.db.delete(s._id);
    }
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "page.deleted",
      targetType: "pages",
      targetId: args.id,
      summary: `Deleted custom page ${page.title} (${page.route})`,
    });
  },
});

export const listSectionsByPage = query({
  args: { pageSlug: v.string(), includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("page_sections")
      .withIndex("by_pageSlug", (q) => q.eq("pageSlug", args.pageSlug))
      .collect();
    return rows
      .filter((s) => (args.includeDrafts ? true : s.visible && !s.isDraft))
      .sort((a, b) => a.order - b.order);
  },
});

export const upsertSection = mutation({
  args: {
    id: v.optional(v.id("page_sections")),
    pageSlug: v.string(),
    sectionKey: v.string(),
    sectionType: v.string(),
    title: v.string(),
    subtitle: v.optional(v.string()),
    eyebrow: v.optional(v.string()),
    body: v.optional(v.string()),
    itemsJson: v.optional(v.string()),
    buttonsJson: v.optional(v.string()),
    mediaRefsJson: v.optional(v.string()),
    styleConfigJson: v.optional(v.string()),
    visible: v.boolean(),
    isDraft: v.boolean(),
    order: v.number(),
    saveRevisionLabel: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, args.isDraft ? "content_write" : "publish");
    const { id, saveRevisionLabel, ...fields } = args;
    const now = Date.now();
    const payload = { ...fields, updatedAt: now };

    let targetId = id;
    if (targetId) {
      await ctx.db.patch(targetId, payload);
    } else {
      const existing = await ctx.db
        .query("page_sections")
        .withIndex("by_page_and_key", (q) =>
          q.eq("pageSlug", args.pageSlug).eq("sectionKey", args.sectionKey),
        )
        .first();
      if (existing) {
        await ctx.db.patch(existing._id, payload);
        targetId = existing._id;
      } else {
        targetId = await ctx.db.insert("page_sections", payload);
      }
    }

    if (saveRevisionLabel) {
      const existingRevs = await ctx.db
        .query("page_revisions")
        .withIndex("by_pageSlug", (q) => q.eq("pageSlug", args.pageSlug))
        .collect();
      await ctx.db.insert("page_revisions", {
        entityType: "page_section",
        entityId: targetId,
        pageSlug: args.pageSlug,
        versionNumber: existingRevs.length + 1,
        label: saveRevisionLabel,
        snapshotJson: JSON.stringify(payload),
        createdBy: actor.userId,
        createdByEmail: actor.user.email,
        createdAt: now,
      });
    }

    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "section.saved",
      targetType: "page_sections",
      targetId,
      summary: `Saved section '${args.sectionKey}' on page '${args.pageSlug}'`,
    });

    return targetId;
  },
});

export const reorderSections = mutation({
  args: {
    pageSlug: v.string(),
    orderedIds: v.array(v.id("page_sections")),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "content_write");
    for (let i = 0; i < args.orderedIds.length; i++) {
      await ctx.db.patch(args.orderedIds[i], {
        order: i,
        updatedAt: Date.now(),
      });
    }
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "section.reordered",
      targetType: "page_sections",
      summary: `Reordered ${args.orderedIds.length} sections on page '${args.pageSlug}'`,
    });
  },
});

export const deleteSection = mutation({
  args: { id: v.id("page_sections") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "content_write");
    const doc = await ctx.db.get(args.id);
    if (!doc) return;
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "section.deleted",
      targetType: "page_sections",
      targetId: args.id,
      summary: `Deleted section '${doc.sectionKey}' from page '${doc.pageSlug}'`,
    });
  },
});

// ==================== CONTENT BLOCKS ====================

export const upsertContentBlock = mutation({
  args: {
    id: v.optional(v.id("content_blocks")),
    blockKey: v.string(),
    pageSlug: v.string(),
    sectionKey: v.string(),
    blockType: v.string(),
    label: v.string(),
    contentJson: v.string(),
    styleJson: v.optional(v.string()),
    visible: v.boolean(),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "content_write");
    const { id, ...fields } = args;
    const payload = { ...fields, updatedAt: Date.now() };
    if (id) {
      await ctx.db.patch(id, payload);
      return id;
    }
    const created = await ctx.db.insert("content_blocks", payload);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "block.saved",
      targetType: "content_blocks",
      targetId: created,
      summary: `Saved content block '${args.blockKey}' on '${args.pageSlug}'`,
    });
    return created;
  },
});

export const deleteContentBlock = mutation({
  args: { id: v.id("content_blocks") },
  handler: async (ctx, args) => {
    await requireAdminActor(ctx, "content_write");
    await ctx.db.delete(args.id);
  },
});

// ==================== NAVIGATION & FOOTER ====================

export const listNavigationItems = query({
  args: { includeHidden: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const items = await ctx.db.query("navigation_items").collect();
    return items
      .filter((i) => (args.includeHidden ? true : i.visible))
      .sort((a, b) => a.order - b.order);
  },
});

export const upsertNavigationItem = mutation({
  args: {
    id: v.optional(v.id("navigation_items")),
    label: v.string(),
    href: v.string(),
    parentId: v.optional(v.string()),
    location: v.union(v.literal("header"), v.literal("cta"), v.literal("mobile")),
    kind: v.union(
      v.literal("link"),
      v.literal("dropdown"),
      v.literal("cta"),
      v.literal("external"),
    ),
    openInNewTab: v.boolean(),
    visible: v.boolean(),
    hideWhenEmptyBlog: v.optional(v.boolean()),
    badge: v.optional(v.string()),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "content_write");
    const { id, ...fields } = args;
    const payload = { ...fields, updatedAt: Date.now() };
    const resultId = id
      ? (await ctx.db.patch(id, payload), id)
      : await ctx.db.insert("navigation_items", payload);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "nav.saved",
      targetType: "navigation_items",
      targetId: resultId,
      summary: `Saved navigation item '${args.label}' -> ${args.href}`,
    });
    return resultId;
  },
});

export const deleteNavigationItem = mutation({
  args: { id: v.id("navigation_items") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "content_write");
    const doc = await ctx.db.get(args.id);
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "nav.deleted",
      targetType: "navigation_items",
      targetId: args.id,
      summary: `Deleted navigation item '${doc?.label ?? args.id}'`,
    });
  },
});

export const getFooterConfig = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("footer_config")
      .withIndex("by_configKey", (q) => q.eq("configKey", "main"))
      .first();
  },
});

export const upsertFooterConfig = mutation({
  args: {
    tagline: v.string(),
    description: v.string(),
    registrationLabel: v.optional(v.string()),
    registrationNumber: v.optional(v.string()),
    columnsJson: v.string(),
    legalLinksJson: v.string(),
    socialLinksJson: v.string(),
    whatsappLabel: v.string(),
    whatsappUrl: v.string(),
    copyrightText: v.string(),
    showLegalModals: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "settings_write");
    const existing = await ctx.db
      .query("footer_config")
      .withIndex("by_configKey", (q) => q.eq("configKey", "main"))
      .first();
    const payload = { configKey: "main", ...args, updatedAt: Date.now() };
    if (existing) {
      await ctx.db.patch(existing._id, payload);
    } else {
      await ctx.db.insert("footer_config", payload);
    }
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "footer.updated",
      targetType: "footer_config",
      summary: "Updated global footer configuration",
    });
  },
});

// ==================== GLOBAL DESIGN SETTINGS & SEO ====================

export const getGlobalDesignSettings = query({
  args: { key: v.optional(v.union(v.literal("active"), v.literal("draft"))) },
  handler: async (ctx, args) => {
    const targetKey = args.key ?? "active";
    const found = await ctx.db
      .query("global_design_settings")
      .withIndex("by_key", (q) => q.eq("key", targetKey))
      .first();
    if (found) return found;
    if (targetKey === "draft") {
      return await ctx.db
        .query("global_design_settings")
        .withIndex("by_key", (q) => q.eq("key", "active"))
        .first();
    }
    return null;
  },
});

export const saveGlobalDesignSettings = mutation({
  args: {
    key: v.union(v.literal("active"), v.literal("draft")),
    brandName: v.string(),
    brandTagline: v.string(),
    brandMessage: v.string(),
    headingFont: v.string(),
    bodyFont: v.string(),
    paletteJson: v.string(),
    buttonPresetsJson: v.string(),
    spacingPreset: v.string(),
    radiusPreset: v.string(),
    animationsEnabled: v.boolean(),
    reducedMotionRespect: v.boolean(),
    defaultThemeMode: v.string(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(
      ctx,
      args.key === "active" ? "settings_write" : "content_write",
    );
    const existing = await ctx.db
      .query("global_design_settings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .first();
    const payload = { ...args, updatedAt: Date.now() };
    if (existing) {
      await ctx.db.patch(existing._id, payload);
    } else {
      await ctx.db.insert("global_design_settings", payload);
    }
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: args.key === "active" ? "design.published" : "design.draft_saved",
      targetType: "global_design_settings",
      summary: `Saved ${args.key} global design tokens`,
    });
  },
});

export const listSeoMetadata = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("seo_metadata").collect();
  },
});

export const getSeoByRoute = query({
  args: { route: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("seo_metadata")
      .withIndex("by_route", (q) => q.eq("route", args.route))
      .first();
  },
});

export const upsertSeoMetadata = mutation({
  args: {
    route: v.string(),
    pageTitle: v.string(),
    metaDescription: v.string(),
    keywords: v.optional(v.string()),
    ogTitle: v.optional(v.string()),
    ogDescription: v.optional(v.string()),
    ogImage: v.optional(v.string()),
    canonicalUrl: v.optional(v.string()),
    noIndex: v.boolean(),
    structuredDataJson: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "content_write");
    const existing = await ctx.db
      .query("seo_metadata")
      .withIndex("by_route", (q) => q.eq("route", args.route))
      .first();
    const payload = { ...args, updatedAt: Date.now() };
    if (existing) {
      await ctx.db.patch(existing._id, payload);
    } else {
      await ctx.db.insert("seo_metadata", payload);
    }
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "seo.updated",
      targetType: "seo_metadata",
      summary: `Updated SEO metadata for route '${args.route}'`,
    });
  },
});

// ==================== FORMS MANAGER ====================

export const listFormDefinitions = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("form_definitions").collect();
  },
});

export const getFormByKey = query({
  args: { formKey: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("form_definitions")
      .withIndex("by_formKey", (q) => q.eq("formKey", args.formKey))
      .first();
  },
});

export const upsertFormDefinition = mutation({
  args: {
    formKey: v.string(),
    title: v.string(),
    subtitle: v.optional(v.string()),
    recipientEmail: v.string(),
    successMessage: v.string(),
    redirectUrl: v.optional(v.string()),
    whatsappFallback: v.optional(v.string()),
    fieldsJson: v.string(),
    submitLabel: v.string(),
    active: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "content_write");
    const existing = await ctx.db
      .query("form_definitions")
      .withIndex("by_formKey", (q) => q.eq("formKey", args.formKey))
      .first();
    const payload = { ...args, updatedAt: Date.now() };
    if (existing) {
      await ctx.db.patch(existing._id, payload);
    } else {
      await ctx.db.insert("form_definitions", payload);
    }
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "form.updated",
      targetType: "form_definitions",
      summary: `Updated form definition '${args.formKey}'`,
    });
  },
});

// ==================== REVISIONS & AUDIT LOGS ====================

export const listRevisions = query({
  args: { pageSlug: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireAdminActor(ctx, "read");
    const rows = args.pageSlug
      ? await ctx.db
          .query("page_revisions")
          .withIndex("by_pageSlug", (q) => q.eq("pageSlug", args.pageSlug))
          .collect()
      : await ctx.db.query("page_revisions").collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt).slice(0, 60);
  },
});

export const restoreRevisionSnapshot = mutation({
  args: { revisionId: v.id("page_revisions") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "publish");
    const rev = await ctx.db.get(args.revisionId);
    if (!rev) throw new Error("Revision not found");

    if (rev.entityType === "page_section") {
      const parsed = JSON.parse(rev.snapshotJson) as Record<string, unknown>;
      const targetId = rev.entityId as never;
      const existing = await ctx.db.get(targetId);
      if (existing) {
        await ctx.db.patch(targetId, { ...parsed, updatedAt: Date.now() });
      }
    }

    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "revision.restored",
      targetType: rev.entityType,
      targetId: rev.entityId,
      summary: `Restored revision v${rev.versionNumber} (${rev.label})`,
    });
  },
});

export const listAuditLogs = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    await requireAdminActor(ctx, "read");
    const logs = await ctx.db
      .query("audit_logs")
      .withIndex("by_createdAt")
      .order("desc")
      .take(args.limit ?? 100);
    return logs;
  },
});
