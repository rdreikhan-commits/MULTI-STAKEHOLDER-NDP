import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const isVercel = process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
const dbUrl = process.env.DATABASE_URL || "";
const isPostgres = dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

function run(cmd) {
  console.log(`[vercel-build] Running: ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

if (isVercel || isPostgres) {
  const pgSchema = path.join(process.cwd(), "prisma", "schema.postgresql.prisma");
  const mainSchema = path.join(process.cwd(), "prisma", "schema.prisma");
  if (fs.existsSync(pgSchema)) {
    fs.copyFileSync(pgSchema, mainSchema);
    console.log("[vercel-build] Switched prisma/schema.prisma to PostgreSQL.");
  }
}

run("npx prisma generate");

if (isPostgres) {
  run("npx prisma db push --skip-generate");
  // Seed only if roles table is empty (safe for production re-deploys)
  try {
    run(
      'node -e "const { PrismaClient } = require(\'@prisma/client\'); const p = new PrismaClient(); p.role.count().then(c => { console.log(\'Existing roles:\', c); process.exit(c === 0 ? 42 : 0); }).catch(() => process.exit(0));"'
    );
  } catch (err) {
    if (err && typeof err === "object" && "status" in err && err.status === 42) {
      console.log("[vercel-build] Empty PostgreSQL database detected — running initial seed...");
      run("npx tsx prisma/seed.ts");
    }
  }
}

run("npx next build");
