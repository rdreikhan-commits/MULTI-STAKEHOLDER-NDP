import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request) {
  const { session, errorResponse } = await requireAuth(undefined, "GET", "/api/forum");
  if (errorResponse || !session) return errorResponse!;

  const { searchParams } = new URL(req.url);
  const threadType = searchParams.get("threadType") || "SUPPLY_PUBLIC";
  const projectId = searchParams.get("projectId");

  const threads = await prisma.forumThread.findMany({
    where: {
      deletedAt: null,
      threadType,
      ...(projectId ? { projectId } : {}),
    },
    include: {
      project: { select: { id: true, projectCode: true, title: true } },
      author: { select: { id: true, fullName: true, role: { select: { code: true } } } },
      posts: {
        where: session.roleCode === "ROLE_PEMERINTAH" ? undefined : { deletedAt: null },
        include: {
          author: { select: { id: true, fullName: true, role: { select: { code: true } } } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ threads });
}

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(undefined, "POST", "/api/forum");
  if (errorResponse || !session) return errorResponse!;

  const body = await req.json();

  if (body.kind === "POST_REPLY") {
    if (!body.threadId || !body.content) {
      return NextResponse.json({ error: "threadId dan isi balasan wajib diisi." }, { status: 400 });
    }
    const post = await prisma.forumPost.create({
      data: {
        threadId: body.threadId,
        authorId: session.userId,
        content: String(body.content).trim(),
      },
    });
    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "FORUM_POST_CREATED",
      entityType: "FORUM_POST",
      entityId: post.id,
      httpStatus: 201,
      method: "POST",
      path: "/api/forum",
    });
    return NextResponse.json({ post }, { status: 201 });
  }

  if (!body.title || !body.content) {
    return NextResponse.json({ error: "Judul dan isi diskusi wajib diisi." }, { status: 400 });
  }

  const thread = await prisma.forumThread.create({
    data: {
      projectId: body.projectId || null,
      stageNo: body.stageNo ? Number(body.stageNo) : null,
      threadType: body.threadType || "SUPPLY_PUBLIC",
      title: String(body.title).trim(),
      authorId: session.userId,
      posts: {
        create: {
          authorId: session.userId,
          content: String(body.content).trim(),
        },
      },
    },
    include: { posts: true },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "FORUM_THREAD_CREATED",
    entityType: "FORUM_THREAD",
    entityId: thread.id,
    projectId: body.projectId || null,
    httpStatus: 201,
    method: "POST",
    path: "/api/forum",
  });

  return NextResponse.json({ thread }, { status: 201 });
}

// M10.4: Moderasi Forum (soft delete `mod` + alasan wajib oleh Pemerintah [Adm])
export async function PATCH(req: Request) {
  const { session, errorResponse } = await requireAuth(["ROLE_PEMERINTAH"], "PATCH", "/api/forum");
  if (errorResponse || !session) return errorResponse!;

  const { postId, threadId, reason } = await req.json();
  if (!reason || String(reason).trim().length < 5) {
    return NextResponse.json({ error: "Alasan moderasi wajib diisi (minimal 5 karakter)." }, { status: 400 });
  }

  if (postId) {
    await prisma.forumPost.update({
      where: { id: postId },
      data: {
        deletedAt: new Date(),
        moderationReason: String(reason).trim(),
        moderatedBy: session.userId,
      },
    });
  } else if (threadId) {
    await prisma.forumThread.update({
      where: { id: threadId },
      data: { deletedAt: new Date(), status: "CLOSED" },
    });
  }

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "FORUM_MODERATED_SOFT_DELETE",
    entityType: postId ? "FORUM_POST" : "FORUM_THREAD",
    entityId: postId || threadId,
    httpStatus: 200,
    method: "PATCH",
    path: "/api/forum",
    details: { reason },
  });

  return NextResponse.json({ ok: true });
}
