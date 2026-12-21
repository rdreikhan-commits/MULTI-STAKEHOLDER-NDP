import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const { session, errorResponse } = await requireAuth(undefined, "GET", "/api/events");
  if (errorResponse || !session) return errorResponse!;

  const events = await prisma.event.findMany({
    where: { deletedAt: null },
    include: {
      project: { select: { id: true, projectCode: true, title: true } },
      organizer: { select: { fullName: true } },
      registrations: {
        include: { user: { select: { id: true, fullName: true, role: { select: { code: true } } } } },
      },
    },
    orderBy: { eventDate: "asc" },
  });

  return NextResponse.json({
    events: events.map((ev) => ({
      ...ev,
      myRegistration: ev.registrations.find((r) => r.userId === session.userId) ?? null,
    })),
  });
}

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(["ROLE_PEMERINTAH"], "POST", "/api/events");
  if (errorResponse || !session) return errorResponse!;

  try {
    const { projectId, title, description, location, eventDate, quota } = await req.json();
    if (!title || !location || !eventDate) {
      return NextResponse.json({ error: "Judul, lokasi, dan tanggal event wajib diisi." }, { status: 400 });
    }

    const ev = await prisma.event.create({
      data: {
        projectId: projectId || null,
        organizerId: session.userId,
        title: String(title).trim(),
        description: String(description || ""),
        location: String(location).trim(),
        eventDate: new Date(eventDate),
        quota: Number(quota || 100),
      },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "LAUNCH_EVENT_CREATED",
      entityType: "EVENT",
      entityId: ev.id,
      projectId: projectId || null,
      httpStatus: 201,
      method: "POST",
      path: "/api/events",
    });

    return NextResponse.json({ event: ev }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal membuat event." }, { status: 500 });
  }
}

// M9.3: Online event registration for all 5 roles -> generate ticketCode
export async function PUT(req: Request) {
  const { session, errorResponse } = await requireAuth(undefined, "PUT", "/api/events");
  if (errorResponse || !session) return errorResponse!;

  const { eventId } = await req.json();
  const ev = await prisma.event.findUnique({
    where: { id: eventId },
    include: { registrations: true },
  });
  if (!ev || ev.deletedAt) {
    return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
  }
  if (ev.registrations.length >= ev.quota) {
    return NextResponse.json({ error: "Kuota peserta event sudah penuh." }, { status: 409 });
  }

  const ticketCode = `EVT-GRT-${Math.floor(100000 + Math.random() * 900000)}`;
  const reg = await prisma.eventRegistration.upsert({
    where: { eventId_userId: { eventId, userId: session.userId } },
    update: { attendanceStatus: "REGISTERED" },
    create: {
      eventId,
      userId: session.userId,
      ticketCode,
      attendanceStatus: "REGISTERED",
    },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "EVENT_REGISTERED",
    entityType: "EVENT_REGISTRATION",
    entityId: reg.id,
    projectId: ev.projectId,
    httpStatus: 200,
    method: "PUT",
    path: "/api/events",
    details: { ticketCode: reg.ticketCode },
  });

  return NextResponse.json({ registration: reg });
}
