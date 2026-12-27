import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { logAudit, requireAdminActor, resolveStorageOrUrl } from "./rbac";

const publishStatus = v.union(
  v.literal("draft"),
  v.literal("published"),
  v.literal("archived"),
);

// ==================== PRODUCTS ====================

export const listProducts = query({
  args: { includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const items = await ctx.db.query("products").collect();
    const filtered = items
      .filter((p) => (args.includeDrafts ? true : p.status === "published"))
      .sort((a, b) => a.order - b.order);

    return await Promise.all(
      filtered.map(async (p) => ({
        ...p,
        logoUrl: await resolveStorageOrUrl(ctx, p.logoUrl),
        coverImage: await resolveStorageOrUrl(ctx, p.coverImage),
        screenshots: await Promise.all(
          p.screenshots.map((s) => resolveStorageOrUrl(ctx, s)),
        ),
      })),
    );
  },
});

export const getProductBySlug = query({
  args: { slug: v.string(), includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const product = await ctx.db
      .query("products")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
    if (!product) return null;
    if (!args.includeDrafts && product.status !== "published") return null;

    return {
      ...product,
      logoUrl: await resolveStorageOrUrl(ctx, product.logoUrl),
      coverImage: await resolveStorageOrUrl(ctx, product.coverImage),
      screenshots: await Promise.all(
        product.screenshots.map((s) => resolveStorageOrUrl(ctx, s)),
      ),
    };
  },
});

export const upsertProduct = mutation({
  args: {
    id: v.optional(v.id("products")),
    slug: v.string(),
    name: v.string(),
    shortValueProp: v.string(),
    fullDescription: v.string(),
    category: v.string(),
    logoUrl: v.optional(v.string()),
    coverImage: v.optional(v.string()),
    screenshots: v.array(v.string()),
    features: v.array(v.string()),
    benefits: v.array(v.string()),
    tags: v.array(v.string()),
    techHighlights: v.array(v.string()),
    demoUrl: v.optional(v.string()),
    demoVerified: v.boolean(),
    externalUrl: v.optional(v.string()),
    ctaLabel: v.optional(v.string()),
    secondaryCtaLabel: v.optional(v.string()),
    secondaryCtaUrl: v.optional(v.string()),
    videoAssetId: v.optional(v.string()),
    model3dAssetId: v.optional(v.string()),
    featured: v.boolean(),
    status: publishStatus,
    seoTitle: v.optional(v.string()),
    seoDescription: v.optional(v.string()),
    ogImage: v.optional(v.string()),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(
      ctx,
      args.status === "published" ? "publish" : "content_write",
    );
    const { id, ...fields } = args;
    const payload = { ...fields, updatedAt: Date.now() };
    const resultId = id
      ? (await ctx.db.patch(id, payload), id)
      : await ctx.db.insert("products", payload);

    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: id ? "product.updated" : "product.created",
      targetType: "products",
      targetId: resultId,
      summary: `${id ? "Updated" : "Created"} product '${args.name}'`,
    });
    return resultId;
  },
});

export const deleteProduct = mutation({
  args: { id: v.id("products") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "publish");
    const doc = await ctx.db.get(args.id);
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "product.deleted",
      targetType: "products",
      targetId: args.id,
      summary: `Deleted product '${doc?.name ?? args.id}'`,
    });
  },
});

// ==================== PROGRAMS ====================

export const listPrograms = query({
  args: { includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const items = await ctx.db.query("programs").collect();
    const filtered = items
      .filter((p) => (args.includeDrafts ? true : p.status === "published"))
      .sort((a, b) => a.order - b.order);

    return await Promise.all(
      filtered.map(async (p) => ({
        ...p,
        coverImage: await resolveStorageOrUrl(ctx, p.coverImage),
        gallery: await Promise.all(p.gallery.map((g) => resolveStorageOrUrl(ctx, g))),
      })),
    );
  },
});

export const getProgramBySlug = query({
  args: { slug: v.string(), includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const program = await ctx.db
      .query("programs")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
    if (!program) return null;
    if (!args.includeDrafts && program.status !== "published") return null;
    return {
      ...program,
      coverImage: await resolveStorageOrUrl(ctx, program.coverImage),
      gallery: await Promise.all(program.gallery.map((g) => resolveStorageOrUrl(ctx, g))),
    };
  },
});

export const upsertProgram = mutation({
  args: {
    id: v.optional(v.id("programs")),
    slug: v.string(),
    name: v.string(),
    subtitle: v.optional(v.string()),
    description: v.string(),
    duration: v.string(),
    audience: v.optional(v.string()),
    mode: v.optional(v.string()),
    skills: v.array(v.string()),
    eligibility: v.optional(v.string()),
    outcomes: v.array(v.string()),
    coverImage: v.optional(v.string()),
    gallery: v.array(v.string()),
    registrationUrl: v.optional(v.string()),
    ctaLabel: v.optional(v.string()),
    pricingNote: v.optional(v.string()),
    externalRoute: v.optional(v.string()),
    videoAssetId: v.optional(v.string()),
    model3dAssetId: v.optional(v.string()),
    featured: v.boolean(),
    status: publishStatus,
    seoTitle: v.optional(v.string()),
    seoDescription: v.optional(v.string()),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(
      ctx,
      args.status === "published" ? "publish" : "content_write",
    );
    const { id, ...fields } = args;
    const payload = { ...fields, updatedAt: Date.now() };
    const resultId = id
      ? (await ctx.db.patch(id, payload), id)
      : await ctx.db.insert("programs", payload);

    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: id ? "program.updated" : "program.created",
      targetType: "programs",
      targetId: resultId,
      summary: `${id ? "Updated" : "Created"} program '${args.name}'`,
    });
    return resultId;
  },
});

export const deleteProgram = mutation({
  args: { id: v.id("programs") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "publish");
    const doc = await ctx.db.get(args.id);
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "program.deleted",
      targetType: "programs",
      targetId: args.id,
      summary: `Deleted program '${doc?.name ?? args.id}'`,
    });
  },
});

// ==================== FOR COLLEGES & YOUTH CONNECT ====================

export const listCollegePrograms = query({
  args: { includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const items = await ctx.db.query("college_programs").collect();
    const filtered = items
      .filter((c) => (args.includeDrafts ? true : c.status === "published"))
      .sort((a, b) => a.order - b.order);

    return await Promise.all(
      filtered.map(async (c) => ({
        ...c,
        coverImage: await resolveStorageOrUrl(ctx, c.coverImage),
        gallery: await Promise.all(c.gallery.map((g) => resolveStorageOrUrl(ctx, g))),
      })),
    );
  },
});

export const upsertCollegeProgram = mutation({
  args: {
    id: v.optional(v.id("college_programs")),
    slug: v.string(),
    title: v.string(),
    programCategory: v.union(
      v.literal("session"),
      v.literal("workshop"),
      v.literal("youth_connect"),
      v.literal("codebharat"),
      v.literal("hackathon"),
      v.literal("collaboration"),
    ),
    subtitle: v.optional(v.string()),
    description: v.string(),
    highlights: v.array(v.string()),
    institutionName: v.optional(v.string()),
    eventDate: v.optional(v.string()),
    location: v.optional(v.string()),
    coverImage: v.optional(v.string()),
    gallery: v.array(v.string()),
    videoAssetId: v.optional(v.string()),
    ctaLabel: v.optional(v.string()),
    ctaUrl: v.optional(v.string()),
    featured: v.boolean(),
    status: publishStatus,
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "content_write");
    const { id, ...fields } = args;
    const payload = { ...fields, updatedAt: Date.now() };
    const resultId = id
      ? (await ctx.db.patch(id, payload), id)
      : await ctx.db.insert("college_programs", payload);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: id ? "college.updated" : "college.created",
      targetType: "college_programs",
      targetId: resultId,
      summary: `${id ? "Updated" : "Created"} college item '${args.title}'`,
    });
    return resultId;
  },
});

export const deleteCollegeProgram = mutation({
  args: { id: v.id("college_programs") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "publish");
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "college.deleted",
      targetType: "college_programs",
      targetId: args.id,
      summary: `Deleted college initiative ${args.id}`,
    });
  },
});

// ==================== COMMUNITY ====================

export const listCommunityItems = query({
  args: { includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const items = await ctx.db.query("community_items").collect();
    const filtered = items
      .filter((c) => (args.includeDrafts ? true : c.status === "published"))
      .sort((a, b) => a.order - b.order);

    return await Promise.all(
      filtered.map(async (c) => ({
        ...c,
        imageUrl: await resolveStorageOrUrl(ctx, c.imageUrl),
      })),
    );
  },
});

export const upsertCommunityItem = mutation({
  args: {
    id: v.optional(v.id("community_items")),
    title: v.string(),
    category: v.union(
      v.literal("whatsapp"),
      v.literal("instagram"),
      v.literal("vijayapura_event"),
      v.literal("student_activity"),
      v.literal("upcoming_event"),
      v.literal("featured_video"),
    ),
    subtitle: v.optional(v.string()),
    description: v.string(),
    location: v.optional(v.string()),
    eventDate: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    videoAssetId: v.optional(v.string()),
    externalUrl: v.optional(v.string()),
    ctaLabel: v.optional(v.string()),
    featured: v.boolean(),
    status: publishStatus,
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "content_write");
    const { id, ...fields } = args;
    const payload = { ...fields, updatedAt: Date.now() };
    const resultId = id
      ? (await ctx.db.patch(id, payload), id)
      : await ctx.db.insert("community_items", payload);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: id ? "community.updated" : "community.created",
      targetType: "community_items",
      targetId: resultId,
      summary: `${id ? "Updated" : "Created"} community entry '${args.title}'`,
    });
    return resultId;
  },
});

export const deleteCommunityItem = mutation({
  args: { id: v.id("community_items") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "publish");
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "community.deleted",
      targetType: "community_items",
      targetId: args.id,
      summary: `Deleted community entry ${args.id}`,
    });
  },
});

// ==================== AIBILITY HIGHLIGHTS: MONTHLY ACHIEVEMENTS ====================

export const listHighlightMonths = query({
  args: { includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const months = await ctx.db.query("highlights_months").collect();
    const filtered = months
      .filter((m) => (args.includeDrafts ? true : m.status === "published"))
      .sort((a, b) => (b.year !== a.year ? b.year - a.year : a.order - b.order));
    return await Promise.all(
      filtered.map(async (m) => ({
        ...m,
        coverImage: await resolveStorageOrUrl(ctx, m.coverImage),
      })),
    );
  },
});

export const upsertHighlightMonth = mutation({
  args: {
    id: v.optional(v.id("highlights_months")),
    monthSlug: v.string(),
    monthName: v.string(),
    year: v.number(),
    summary: v.string(),
    coverImage: v.optional(v.string()),
    featured: v.boolean(),
    status: publishStatus,
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "content_write");
    const { id, ...fields } = args;
    const payload = { ...fields, updatedAt: Date.now() };
    const resultId = id
      ? (await ctx.db.patch(id, payload), id)
      : await ctx.db.insert("highlights_months", payload);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: id ? "highlights.month_updated" : "highlights.month_created",
      targetType: "highlights_months",
      targetId: resultId,
      summary: `${id ? "Updated" : "Created"} Highlights month '${args.monthName} ${args.year}'`,
    });
    return resultId;
  },
});

export const deleteHighlightMonth = mutation({
  args: { id: v.id("highlights_months") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "publish");
    const month = await ctx.db.get(args.id);
    if (!month) return;
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "highlights.month_deleted",
      targetType: "highlights_months",
      targetId: args.id,
      summary: `Deleted Highlights month '${month.monthName} ${month.year}'`,
    });
  },
});

export const listHighlights = query({
  args: {
    includeDrafts: v.optional(v.boolean()),
    monthSlug: v.optional(v.string()),
    homepageOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const rows = args.monthSlug
      ? await ctx.db
          .query("highlights_achievements")
          .withIndex("by_monthSlug", (q) => q.eq("monthSlug", args.monthSlug!))
          .collect()
      : await ctx.db.query("highlights_achievements").collect();

    const filtered = rows
      .filter((h) => (args.includeDrafts ? true : h.status === "published"))
      .filter((h) => (args.homepageOnly ? h.showOnHomepage : true))
      .sort((a, b) => a.order - b.order);

    return await Promise.all(
      filtered.map(async (h) => ({
        ...h,
        coverImage: await resolveStorageOrUrl(ctx, h.coverImage),
        gallery: await Promise.all(h.gallery.map((g) => resolveStorageOrUrl(ctx, g))),
      })),
    );
  },
});

export const getHighlightBySlug = query({
  args: { slug: v.string(), includeDrafts: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const doc = await ctx.db
      .query("highlights_achievements")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
    if (!doc) return null;
    if (!args.includeDrafts && doc.status !== "published") return null;
    return {
      ...doc,
      coverImage: await resolveStorageOrUrl(ctx, doc.coverImage),
      gallery: await Promise.all(doc.gallery.map((g) => resolveStorageOrUrl(ctx, g))),
    };
  },
});

export const upsertHighlight = mutation({
  args: {
    id: v.optional(v.id("highlights_achievements")),
    slug: v.string(),
    monthSlug: v.string(),
    title: v.string(),
    summary: v.string(),
    fullStory: v.string(),
    category: v.string(),
    eventDate: v.optional(v.string()),
    location: v.optional(v.string()),
    coverImage: v.optional(v.string()),
    gallery: v.array(v.string()),
    videoAssetId: v.optional(v.string()),
    model3dAssetId: v.optional(v.string()),
    externalUrl: v.optional(v.string()),
    metricsNote: v.optional(v.string()),
    featured: v.boolean(),
    showOnHomepage: v.boolean(),
    status: publishStatus,
    seoTitle: v.optional(v.string()),
    seoDescription: v.optional(v.string()),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(
      ctx,
      args.status === "published" ? "publish" : "content_write",
    );
    const { id, ...fields } = args;
    const payload = { ...fields, updatedAt: Date.now() };
    const resultId = id
      ? (await ctx.db.patch(id, payload), id)
      : await ctx.db.insert("highlights_achievements", payload);

    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: id ? "highlights.item_updated" : "highlights.item_created",
      targetType: "highlights_achievements",
      targetId: resultId,
      summary: `${id ? "Updated" : "Created"} highlight '${args.title}'`,
    });
    return resultId;
  },
});

export const deleteHighlight = mutation({
  args: { id: v.id("highlights_achievements") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "publish");
    const doc = await ctx.db.get(args.id);
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "highlights.item_deleted",
      targetType: "highlights_achievements",
      targetId: args.id,
      summary: `Deleted highlight '${doc?.title ?? args.id}'`,
    });
  },
});

// ==================== LEADERSHIP PROFILES ====================

export const listLeadershipProfiles = query({
  args: { includeUnverified: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const profiles = await ctx.db.query("leadership_profiles").collect();
    const filtered = profiles
      .filter((p) =>
        args.includeUnverified ? true : p.status === "published" && p.verified,
      )
      .sort((a, b) => a.order - b.order);

    return await Promise.all(
      filtered.map(async (p) => ({
        ...p,
        photoUrl: await resolveStorageOrUrl(ctx, p.photoUrl),
      })),
    );
  },
});

export const upsertLeadershipProfile = mutation({
  args: {
    id: v.optional(v.id("leadership_profiles")),
    name: v.string(),
    role: v.string(),
    bio: v.string(),
    photoUrl: v.optional(v.string()),
    credentials: v.optional(v.string()),
    linkedinUrl: v.optional(v.string()),
    email: v.optional(v.string()),
    featured: v.boolean(),
    verified: v.boolean(),
    status: publishStatus,
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "content_write");
    const { id, ...fields } = args;
    const payload = { ...fields, updatedAt: Date.now() };
    const resultId = id
      ? (await ctx.db.patch(id, payload), id)
      : await ctx.db.insert("leadership_profiles", payload);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: id ? "leadership.updated" : "leadership.created",
      targetType: "leadership_profiles",
      targetId: resultId,
      summary: `${id ? "Updated" : "Created"} leadership profile '${args.name}'`,
    });
    return resultId;
  },
});

export const deleteLeadershipProfile = mutation({
  args: { id: v.id("leadership_profiles") },
  handler: async (ctx, args) => {
    const actor = await requireAdminActor(ctx, "publish");
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actorUserId: actor.userId,
      actorEmail: actor.user.email,
      actorRole: actor.effectiveRole,
      action: "leadership.deleted",
      targetType: "leadership_profiles",
      targetId: args.id,
      summary: `Deleted leadership profile ${args.id}`,
    });
  },
});

// ==================== ADMIN OVERVIEW SUMMARY ====================

export const getFullCmsDashboardSummary = query({
  args: {},
  handler: async (ctx) => {
    await requireAdminActor(ctx, "read");
    const [
      pages,
      products,
      programs,
      colleges,
      community,
      months,
      highlights,
      media,
      videos,
      models3d,
      contacts,
      testimonials,
      blogs,
    ] = await Promise.all([
      ctx.db.query("pages").collect(),
      ctx.db.query("products").collect(),
      ctx.db.query("programs").collect(),
      ctx.db.query("college_programs").collect(),
      ctx.db.query("community_items").collect(),
      ctx.db.query("highlights_months").collect(),
      ctx.db.query("highlights_achievements").collect(),
      ctx.db.query("media_assets").collect(),
      ctx.db.query("video_assets").collect(),
      ctx.db.query("model_3d_assets").collect(),
      ctx.db.query("cms_contacts").collect(),
      ctx.db.query("cms_testimonials").collect(),
      ctx.db.query("cms_blog_posts").collect(),
    ]);

    return {
      pages: pages.length,
      products: products.length,
      programs: programs.length,
      colleges: colleges.length,
      community: community.length,
      highlightMonths: months.length,
      highlights: highlights.length,
      mediaAssets: media.length,
      videos: videos.length,
      models3d: models3d.length,
      inquiries: contacts.length,
      unreadInquiries: contacts.filter((c) => !c.status || c.status === "new").length,
      testimonials: testimonials.length,
      blogs: blogs.length,
    };
  },
});
