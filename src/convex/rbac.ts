import { getAuthUserId } from "@convex-dev/auth/server";
import { MutationCtx, QueryCtx } from "./_generated/server";
import { ADMIN_ROLES, AdminRole } from "./schema";

export type AdminPermission =
  | "read"
  | "content_write"
  | "media_write"
  | "publish"
  | "settings_write"
  | "rbac_manage";

const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  [ADMIN_ROLES.SUPER_ADMIN]: [
    "read",
    "content_write",
    "media_write",
    "publish",
    "settings_write",
    "rbac_manage",
  ],
  [ADMIN_ROLES.CONTENT_ADMIN]: ["read", "content_write", "media_write", "publish"],
  [ADMIN_ROLES.MEDIA_MANAGER]: ["read", "media_write"],
  [ADMIN_ROLES.VIEWER]: ["read"],
};

export function resolveEffectiveAdminRole(user: {
  role?: string;
  adminRole?: AdminRole;
  isActive?: boolean;
}): AdminRole | null {
  if (user.isActive === false) return null;
  if (user.adminRole) return user.adminRole;
  if (user.role === "admin") return ADMIN_ROLES.SUPER_ADMIN;
  return null;
}

export async function requireAdminActor(
  ctx: MutationCtx | QueryCtx,
  permission: AdminPermission = "read",
) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  const user = await ctx.db.get(userId);
  if (!user) throw new Error("User record not found");

  const effectiveRole = resolveEffectiveAdminRole(user);
  if (!effectiveRole) {
    throw new Error("Not authorized: Admin access required");
  }

  const allowed = ROLE_PERMISSIONS[effectiveRole] ?? [];
  if (!allowed.includes(permission)) {
    throw new Error(`Forbidden: Role '${effectiveRole}' lacks '${permission}' permission`);
  }

  return { userId, user, effectiveRole };
}

export async function logAudit(
  ctx: MutationCtx,
  params: {
    actorUserId?: string;
    actorEmail?: string;
    actorRole?: string;
    action: string;
    targetType: string;
    targetId?: string;
    summary: string;
    metadataJson?: string;
  },
) {
  await ctx.db.insert("audit_logs", {
    actorUserId: params.actorUserId,
    actorEmail: params.actorEmail,
    actorRole: params.actorRole,
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId,
    summary: params.summary,
    metadataJson: params.metadataJson,
    createdAt: Date.now(),
  });
}

export async function resolveStorageOrUrl(
  ctx: QueryCtx | MutationCtx,
  field?: string | null,
): Promise<string> {
  if (!field) return "";
  const trimmed = field.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  try {
    const resolved = await ctx.storage.getUrl(trimmed as never);
    return resolved || trimmed;
  } catch {
    return trimmed;
  }
}

export function isAllowedExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const ALLOWED_3D_DOMAINS = [
  "sketchfab.com",
  "www.sketchfab.com",
  "modelviewer.dev",
  "cdn.aibility.co.in",
  "aibility.co.in",
  "raw.githubusercontent.com",
  "huggingface.co",
];

export function isAllowed3DHost(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    return ALLOWED_3D_DOMAINS.some(
      (domain) => parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`),
    );
  } catch {
    return false;
  }
}
