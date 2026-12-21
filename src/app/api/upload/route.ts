import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireAuth } from "@/lib/rbac";

const ALLOWED_EXT = new Set([".pdf", ".png", ".jpg", ".jpeg", ".webp", ".doc", ".docx", ".xlsx"]);
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(undefined, "POST", "/api/upload");
  if (errorResponse || !session) return errorResponse!;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Ukuran berkas maksimal 5 MB." }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: "Format berkas harus PDF, JPG, PNG, WEBP, DOCX, atau XLSX." },
        { status: 400 }
      );
    }

    const safeBase = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 40);
    const filename = `${crypto.randomUUID().slice(0, 8)}-${safeBase}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    // On Vercel serverless (read-only filesystem), return a data URL for files <= 1.5 MB
    if (process.env.VERCEL === "1") {
      if (file.size > 1.5 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Pada mode serverless Vercel, ukuran berkas maksimal 1.5 MB." },
          { status: 400 }
        );
      }
      const mime = file.type || "application/octet-stream";
      const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;
      return NextResponse.json(
        {
          url: dataUrl,
          fileName: file.name,
          size: file.size,
        },
        { status: 201 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json(
      {
        url: `/uploads/${filename}`,
        fileName: file.name,
        size: file.size,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[UPLOAD_ERROR]", err);
    return NextResponse.json({ error: "Gagal mengunggah berkas." }, { status: 500 });
  }
}
