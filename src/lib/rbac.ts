import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import { SESSION_COOKIE_NAME, verifySessionToken, type SessionPayload } from "./auth";
import { logAudit } from "./audit";
import type { RoleCode } from "./constants";

export async function getSessionUser(): Promise<(SessionPayload & { status: string }) | null> {
  const cookieStore = await cookies();
  let token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    const hdrs = await headers();
    const authHeader = hdrs.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    }
  }

  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: { role: true },
  });

  if (!user || user.deletedAt || user.status !== "ACTIVE") {
    return null;
  }

  return {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    roleCode: user.role.code as RoleCode,
    isPlatformAdmin: user.role.isPlatformAdmin,
    status: user.status,
  };
}

export async function forbidWithAudit(params: {
  actorId?: string | null;
  actorRole?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  projectId?: string | null;
  httpStatus: 401 | 403 | 409;
  method: string;
  path: string;
  message: string;
}) {
  await logAudit({
    actorId: params.actorId ?? null,
    actorRole: params.actorRole ?? null,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId ?? null,
    projectId: params.projectId ?? null,
    httpStatus: params.httpStatus,
    method: params.method,
    path: params.path,
    details: { reason: params.message },
  });

  return NextResponse.json(
    {
      error: params.message,
      code: params.httpStatus === 409 ? "STAGE_LOCKED_CONFLICT" : "FORBIDDEN_RBAC",
      httpStatus: params.httpStatus,
    },
    { status: params.httpStatus }
  );
}

export async function requireAuth(allowedRoles?: RoleCode[], method = "GET", path = "/api") {
  const session = await getSessionUser();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Sesi tidak valid atau belum login." },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.roleCode)) {
    const errorResponse = await forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "RBAC_ROLE_DENIED",
      entityType: "ENDPOINT",
      httpStatus: 403,
      method,
      path,
      message: `Akses ditolak: peran ${session.roleCode} tidak diizinkan mengakses resource ini.`,
    });
    return { session: null, errorResponse };
  }

  return { session, errorResponse: null };
}

export async function assertProjectStageEditable(params: {
  projectId: string;
  stageNo: number;
  actorId: string;
  actorRole: string;
  method: string;
  path: string;
}) {
  const project = await prisma.npdProject.findUnique({
    where: { id: params.projectId },
    include: { stages: true },
  });

  if (!project || project.deletedAt) {
    return {
      project: null,
      errorResponse: NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 }),
    };
  }

  if (project.status === "ARCHIVED") {
    const errorResponse = await forbidWithAudit({
      actorId: params.actorId,
      actorRole: params.actorRole,
      action: "ARCHIVED_PROJECT_MUTATION_BLOCKED",
      entityType: "NPD_PROJECT",
      entityId: project.id,
      projectId: project.id,
      httpStatus: 409,
      method: params.method,
      path: params.path,
      message: "Proyek berstatus ARCHIVED (Read-Only) dan tidak dapat diubah.",
    });
    return { project: null, errorResponse };
  }

  const stage = project.stages.find((s) => s.stageNo === params.stageNo);
  if (!stage || stage.status === "LOCKED") {
    const errorResponse = await forbidWithAudit({
      actorId: params.actorId,
      actorRole: params.actorRole,
      action: "STAGE_LOCKED_VIOLATION",
      entityType: "NPD_STAGE",
      entityId: stage?.id ?? null,
      projectId: project.id,
      httpStatus: 409,
      method: params.method,
      path: params.path,
      message: `HTTP 409 Conflict: Tahap ${params.stageNo} masih terkunci (LOCKED). Selesaikan Stage-Gate sebelumnya terlebih dahulu.`,
    });
    return { project: null, errorResponse };
  }

  return { project, stage, errorResponse: null };
}
