import { prisma } from "./prisma";

interface AuditInput {
  actorId?: string | null;
  actorRole?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  projectId?: string | null;
  httpStatus?: number;
  method?: string;
  path?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export async function logAudit(input: AuditInput) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorRole: input.actorRole ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        projectId: input.projectId ?? null,
        httpStatus: input.httpStatus ?? 200,
        method: input.method ?? "POST",
        path: input.path ?? "/",
        detailsJson: JSON.stringify(input.details ?? {}),
        ipAddress: input.ipAddress ?? "127.0.0.1",
      },
    });
  } catch (err) {
    console.error("[AUDIT_LOG_ERROR]", err);
  }
}

export async function createNotification(input: {
  userId: string;
  projectId?: string | null;
  notifType: "SLA_ALERT" | "INVITATION" | "GATE_DECISION" | "VERIFICATION" | "BROADCAST" | "FORUM";
  title: string;
  message: string;
}) {
  try {
    await prisma.notification.create({
      data: {
        userId: input.userId,
        projectId: input.projectId ?? null,
        notifType: input.notifType,
        title: input.title,
        message: input.message,
        emailSimulated: true,
      },
    });
  } catch (err) {
    console.error("[NOTIFICATION_ERROR]", err);
  }
}
