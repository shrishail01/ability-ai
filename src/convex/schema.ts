import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v, Infer } from "convex/values";

// Preserve legacy roles while supporting fine-grained Admin RBAC roles
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const ADMIN_ROLES = {
  SUPER_ADMIN: "super_admin",
  CONTENT_ADMIN: "content_admin",
  MEDIA_MANAGER: "media_manager",
  VIEWER: "viewer",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);

export const adminRoleValidator = v.union(
  v.literal(ADMIN_ROLES.SUPER_ADMIN),
  v.literal(ADMIN_ROLES.CONTENT_ADMIN),
  v.literal(ADMIN_ROLES.MEDIA_MANAGER),
  v.literal(ADMIN_ROLES.VIEWER),
);

export type Role = Infer<typeof roleValidator>;
export type AdminRole = Infer<typeof adminRoleValidator>;

const publishStatus = v.union(
  v.literal("draft"),
  v.literal("published"),
  v.literal("archived"),
);

const schema = defineSchema(
  {
    ...authTables,

    users: defineTable({
      name: v.optional(v.string()),
      image: v.optional(v.string()),
      email: v.optional(v.string()),
      emailVerificationTime: v.optional(v.number()),
      phone: v.optional(v.string()),
      phoneVerificationTime: v.optional(v.number()),
      isAnonymous: v.optional(v.boolean()),
      role: v.optional(roleValidator),
      adminRole: v.optional(adminRoleValidator),
      isActive: v.optional(v.boolean()),
      lastLoginAt: v.optional(v.number()),
    }).index("email", ["email"]),

    // ==================== LEGACY COMPATIBILITY TABLES ====================
    cms_services: defineTable({
      title: v.string(),
      description: v.string(),
      icon: v.string(),
      color: v.string(),
      benefits: v.array(v.string()),
      technologies: v.array(v.string()),
      image: v.optional(v.string()),
      order: v.number(),
    }),

    cms_projects: defineTable({
      title: v.string(),
      category: v.string(),
      description: v.string(),
      longDescription: v.string(),
      image: v.string(),
      color: v.string(),
      technologies: v.array(v.string()),
      liveUrl: v.optional(v.string()),
      githubUrl: v.optional(v.string()),
      results: v.array(v.string()),
      year: v.string(),
      featured: v.boolean(),
      order: v.number(),
    }),

    cms_blog_posts: defineTable({
      title: v.string(),
      excerpt: v.string(),
      content: v.string(),
      author: v.string(),
      authorRole: v.string(),
      date: v.string(),
      readTime: v.string(),
      category: v.string(),
      image: v.string(),
      tags: v.array(v.string()),
      featured: v.boolean(),
      published: v.optional(v.boolean()),
      order: v.number(),
    }),

    cms_team_members: defineTable({
      name: v.string(),
      role: v.string(),
      bio: v.string(),
      image: v.string(),
      color: v.string(),
      twitter: v.optional(v.string()),
      linkedin: v.optional(v.string()),
      github: v.optional(v.string()),
      order: v.number(),
    }),

    cms_testimonials: defineTable({
      name: v.string(),
      role: v.string(),
      company: v.string(),
      content: v.string(),
      avatar: v.string(),
      rating: v.number(),
      verified: v.optional(v.boolean()),
      order: v.number(),
    }),

    cms_site_settings: defineTable({
      key: v.string(),
      value: v.string(),
      type: v.string(),
      label: v.string(),
      section: v.string(),
    }).index("by_key", ["key"]),

    cms_contacts: defineTable({
      name: v.string(),
      email: v.string(),
      company: v.optional(v.string()),
      service: v.optional(v.string()),
      message: v.string(),
      createdAt: v.string(),
      formKey: v.optional(v.string()),
      phone: v.optional(v.string()),
      inquiryType: v.optional(v.string()),
      organization: v.optional(v.string()),
      status: v.optional(v.union(v.literal("new"), v.literal("reviewed"), v.literal("archived"))),
    }).index("by_formKey", ["formKey"]),

    cms_announcements: defineTable({
      badge: v.string(),
      title: v.string(),
      subtitle: v.string(),
      ctaText: v.string(),
      ctaLink: v.string(),
      theme: v.optional(v.string()),
      active: v.boolean(),
      order: v.number(),
    }),

    // ==================== V2 PAGE BUILDER & DYNAMIC CMS TABLES ====================
    pages: defineTable({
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
      updatedAt: v.number(),
      updatedBy: v.optional(v.string()),
    })
      .index("by_slug", ["slug"])
      .index("by_route", ["route"]),

    page_sections: defineTable({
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
      updatedAt: v.number(),
    })
      .index("by_pageSlug", ["pageSlug"])
      .index("by_page_and_key", ["pageSlug", "sectionKey"]),

    content_blocks: defineTable({
      blockKey: v.string(),
      pageSlug: v.string(),
      sectionKey: v.string(),
      blockType: v.string(),
      label: v.string(),
      contentJson: v.string(),
      styleJson: v.optional(v.string()),
      visible: v.boolean(),
      order: v.number(),
      updatedAt: v.number(),
    })
      .index("by_blockKey", ["blockKey"])
      .index("by_pageSlug", ["pageSlug"]),

    navigation_items: defineTable({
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
      updatedAt: v.number(),
    }).index("by_location", ["location"]),

    footer_config: defineTable({
      configKey: v.string(),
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
      updatedAt: v.number(),
    }).index("by_configKey", ["configKey"]),

    products: defineTable({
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
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_status", ["status"]),

    programs: defineTable({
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
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_status", ["status"]),

    college_programs: defineTable({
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
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_category", ["programCategory"]),

    community_items: defineTable({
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
      updatedAt: v.number(),
    }).index("by_category", ["category"]),

    highlights_months: defineTable({
      monthSlug: v.string(),
      monthName: v.string(),
      year: v.number(),
      summary: v.string(),
      coverImage: v.optional(v.string()),
      featured: v.boolean(),
      status: publishStatus,
      order: v.number(),
      updatedAt: v.number(),
    })
      .index("by_monthSlug", ["monthSlug"])
      .index("by_year", ["year"]),

    highlights_achievements: defineTable({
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
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_monthSlug", ["monthSlug"])
      .index("by_category", ["category"]),

    media_assets: defineTable({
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
      uploadedBy: v.optional(v.string()),
      createdAt: v.number(),
      updatedAt: v.number(),
    }).index("by_category", ["category"]),

    video_assets: defineTable({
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
      uploadedBy: v.optional(v.string()),
      createdAt: v.number(),
      updatedAt: v.number(),
    }).index("by_category", ["category"]),

    model_3d_assets: defineTable({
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
      uploadedBy: v.optional(v.string()),
      createdAt: v.number(),
      updatedAt: v.number(),
    }),

    leadership_profiles: defineTable({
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
      updatedAt: v.number(),
    }),

    form_definitions: defineTable({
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
      updatedAt: v.number(),
    }).index("by_formKey", ["formKey"]),

    seo_metadata: defineTable({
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
      updatedAt: v.number(),
    }).index("by_route", ["route"]),

    global_design_settings: defineTable({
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
      updatedAt: v.number(),
    }).index("by_key", ["key"]),

    page_revisions: defineTable({
      entityType: v.string(),
      entityId: v.string(),
      pageSlug: v.optional(v.string()),
      versionNumber: v.number(),
      label: v.string(),
      snapshotJson: v.string(),
      createdBy: v.optional(v.string()),
      createdByEmail: v.optional(v.string()),
      createdAt: v.number(),
    })
      .index("by_entityType", ["entityType"])
      .index("by_pageSlug", ["pageSlug"]),

    audit_logs: defineTable({
      actorUserId: v.optional(v.string()),
      actorEmail: v.optional(v.string()),
      actorRole: v.optional(v.string()),
      action: v.string(),
      targetType: v.string(),
      targetId: v.optional(v.string()),
      summary: v.string(),
      metadataJson: v.optional(v.string()),
      createdAt: v.number(),
    }).index("by_createdAt", ["createdAt"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;
