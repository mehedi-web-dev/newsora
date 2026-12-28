import { AuditLogModel } from "@/models/AuditLog";
import type { UserRole } from "@/types/backend";

export async function recordAuditLog(params: {
  actorId: string;
  actorRole: UserRole | "SYSTEM_CRON";
  action: string;
  resourceType: "NEWS" | "CATEGORY" | "AUTHOR" | "USER" | "MEDIA" | "AUTH";
  resourceId?: string;
  metadata?: Record<string, unknown>;
}) {
  await AuditLogModel.create({
    actorId: params.actorId,
    actorRole: params.actorRole,
    action: params.action,
    resourceType: params.resourceType,
    resourceId: params.resourceId,
    metadata: params.metadata,
  });
}
