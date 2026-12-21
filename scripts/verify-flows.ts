import assert from "node:assert/strict";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";

async function req(path: string, options: RequestInit = {}, cookie?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (cookie) headers["Cookie"] = cookie;
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const setCookie = res.headers.get("set-cookie");
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json, setCookie: setCookie?.split(";")[0] };
}

async function login(email: string) {
  const r = await req("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password: "Demo1234!" }),
  });
  assert.equal(r.status, 200, `Login failed for ${email}: ${JSON.stringify(r.json)}`);
  assert.ok(r.setCookie, `Missing session cookie for ${email}`);
  return r.setCookie!;
}

async function main() {
  console.log("1. Testing Login & RBAC across 5 roles...");
  const umkmCookie = await login("umkm@demo.id");
  const govCookie = await login("pemerintah@demo.id");
  const akCookie = await login("akademisi@demo.id");
  const sup1Cookie = await login("supplier@demo.id");
  const sup2Cookie = await login("supplier2@demo.id");
  const konCookie = await login("konsumen@demo.id");
  console.log("   OK: All demo accounts authenticated.");

  console.log("2. Testing Pemerintah [Adm] Account Verification...");
  const usersRes = await req("/api/admin/users", {}, govCookie);
  assert.equal(usersRes.status, 200);
  const pendingUser = usersRes.json.users.find(
    (u: { email: string }) => u.email === "umkm.baru@garut.id"
  );
  assert.ok(pendingUser, "Expected pending UMKM user umkm.baru@garut.id");
  if (pendingUser.status === "PENDING_VERIFICATION") {
    const approveRes = await req(
      "/api/admin/users",
      {
        method: "PATCH",
        body: JSON.stringify({ userId: pendingUser.id, action: "APPROVE" }),
      },
      govCookie
    );
    assert.equal(approveRes.status, 200);
  }
  console.log("   OK: Account verification workflow works.");

  console.log("3. Testing Competitive Isolation on supplier_quotes & AES-256-GCM Financial Secrecy...");
  const projList = await req("/api/projects", {}, umkmCookie);
  const p1 = projList.json.projects.find(
    (p: { projectCode: string }) => p.projectCode === "NPD-2027-0001"
  );
  const p2 = projList.json.projects.find(
    (p: { projectCode: string }) => p.projectCode === "NPD-2027-0002"
  );
  assert.ok(p1 && p2, "Seeded projects NPD-2027-0001 & NPD-2027-0002 must exist");

  const umkmDetail = await req(`/api/projects/${p1.id}`, {}, umkmCookie);
  assert.equal(umkmDetail.json.project.financials.canViewEncrypted, true);
  assert.equal(umkmDetail.json.project.supplierQuotes.length, 2);

  const govDetail = await req(`/api/projects/${p1.id}`, {}, govCookie);
  assert.equal(govDetail.json.project.financials.canViewEncrypted, false);
  assert.equal(govDetail.json.project.financials.hpp, undefined);

  const sup1Quotes = await req(`/api/projects/${p1.id}/quotes`, {}, sup1Cookie);
  const sup2Quotes = await req(`/api/projects/${p1.id}/quotes`, {}, sup2Cookie);
  assert.equal(sup1Quotes.json.quotes.length, 1);
  assert.equal(sup2Quotes.json.quotes.length, 1);
  assert.notEqual(sup1Quotes.json.quotes[0].id, sup2Quotes.json.quotes[0].id);
  console.log("   OK: Supplier quotes strictly isolated (`own`) and AES financials protected from [Adm].");

  console.log("4. Testing Stage-Gate & Role RBAC Guardrails (HTTP 403 & HTTP 409) -> Audit Log...");
  // Pemerintah tries Stage-Gate decision -> MUST be HTTP 403
  const forbiddenGate = await req(
    `/api/projects/${p1.id}/gate`,
    {
      method: "POST",
      body: JSON.stringify({ stageNo: 4, decision: "PASS_GO", notes: "Test 403" }),
    },
    govCookie
  );
  assert.equal(forbiddenGate.status, 403);

  // Pemerintah tries creating a product idea (M3 is Read-only for Pemerintah) -> MUST be HTTP 403
  const govIdeaForbidden = await req(
    "/api/ideas",
    {
      method: "POST",
      body: JSON.stringify({ title: "Ide dari Pemerintah", description: "Test 403" }),
    },
    govCookie
  );
  assert.equal(govIdeaForbidden.status, 403);

  // Konsumen on p1 (has open concept test) gets sanitized Co-Creation view (NO financials, quotes, members, or gateHistory)
  const konCoCreation = await req(`/api/projects/${p1.id}`, {}, konCookie);
  assert.equal(konCoCreation.status, 200);
  assert.equal(konCoCreation.json.isConsumerCoCreationView, true);
  assert.equal(konCoCreation.json.project.financials, undefined);
  assert.equal(konCoCreation.json.project.supplierQuotes, undefined);

  // Test Partner Matchmaking, Role Dashboard Tasks, & Collaboration Handoff Request
  const partnersRes = await req("/api/partners", {}, umkmCookie);
  assert.equal(partnersRes.status, 200);
  assert.ok(partnersRes.json.partners.length >= 3);

  const dashRes = await req("/api/dashboard", {}, akCookie);
  assert.equal(dashRes.status, 200);

  const collabReq = await req(
    `/api/projects/${p1.id}/collaborate`,
    {
      method: "POST",
      body: JSON.stringify({
        targetRole: "ROLE_AKADEMISI",
        stageNo: 4,
        message: "Mohon review strategi harga.",
      }),
    },
    umkmCookie
  );
  assert.equal(collabReq.status, 200);

  // UMKM tries editing Akademisi's marketingStrategy -> MUST be HTTP 403
  const umkmMktForbidden = await req(
    `/api/projects/${p1.id}/financials`,
    {
      method: "PUT",
      body: JSON.stringify({ marketingStrategy: { segment: "Test" } }),
    },
    umkmCookie
  );
  assert.equal(umkmMktForbidden.status, 403);

  // Akademisi tries submitting Halal checklist (Pemerintah only) -> MUST be HTTP 403
  const akHalalForbidden = await req(
    `/api/projects/${p2.id}/prototypes`,
    {
      method: "POST",
      body: JSON.stringify({
        kind: "LAB_CERT",
        recordType: "HALAL_CHECKLIST",
        title: "Halal oleh Akademisi",
      }),
    },
    akCookie
  );
  assert.equal(akHalalForbidden.status, 403);

  // Akademisi tries writing to LOCKED Stage 5 on p1 -> MUST be HTTP 409
  const conflictStage = await req(
    `/api/projects/${p1.id}/prototypes`,
    {
      method: "POST",
      body: JSON.stringify({ title: "Illegal Stage 5 Write", samplingNotes: "Test 409" }),
    },
    akCookie
  );
  assert.equal(conflictStage.status, 409);

  // Check Audit Log captured both 403 and 409
  const auditRes = await req("/api/admin/audit-logs?statusFilter=ALERT", {}, govCookie);
  assert.equal(auditRes.status, 200);
  const statuses = auditRes.json.logs.map((l: { httpStatus: number }) => l.httpStatus);
  assert.ok(statuses.includes(403) && statuses.includes(409));
  console.log("   OK: HTTP 403 & 409 guardrails enforced and logged to Immutable Audit Log.");

  console.log("5. Testing Create Project + Weighted Screening Validation (must equal 100%)...");
  const newProj = await req(
    "/api/projects",
    {
      method: "POST",
      body: JSON.stringify({
        title: "Sabuk Kulit Heritage Sukaregang",
        description: "Proyek uji alur Gate 1 -> Gate 2",
        sector: "Kerajinan Kulit & Fesyen",
        initialBudget: 15000000,
      }),
    },
    umkmCookie
  );
  assert.equal(newProj.status, 201);
  const newProjId = newProj.json.project.id;

  // Konsumen trying to access private active project with NO open public test -> MUST be HTTP 403
  const konPrivateForbidden = await req(`/api/projects/${newProjId}`, {}, konCookie);
  assert.equal(konPrivateForbidden.status, 403);

  // Anti-fast-track: Gate 1 PASS_GO with 0 ideas MUST fail with HTTP 400
  const fastTrackG1 = await req(
    `/api/projects/${newProjId}/gate`,
    {
      method: "POST",
      body: JSON.stringify({ stageNo: 1, decision: "PASS_GO", notes: "Coba fast track" }),
    },
    umkmCookie
  );
  assert.equal(fastTrackG1.status, 400);

  // Add 1 idea, then Gate 1 PASS_GO succeeds -> unlocks Stage 2
  const addIdea = await req(
    "/api/ideas",
    {
      method: "POST",
      body: JSON.stringify({
        projectId: newProjId,
        sourceType: "COCREATION",
        title: "Ide Sabuk Kulit",
        description: "Sabuk kulit sapi Garut.",
      }),
    },
    umkmCookie
  );
  assert.equal(addIdea.status, 201);

  const g1 = await req(
    `/api/projects/${newProjId}/gate`,
    {
      method: "POST",
      body: JSON.stringify({ stageNo: 1, decision: "PASS_GO", notes: "Lanjut screening" }),
    },
    umkmCookie
  );
  assert.equal(g1.status, 200);

  // Anti-fast-track: Gate 2 PASS_GO without Akademisi/Supplier/Gov inputs MUST fail with HTTP 400
  const fastTrackG2 = await req(
    `/api/projects/${newProjId}/gate`,
    {
      method: "POST",
      body: JSON.stringify({ stageNo: 2, decision: "PASS_GO", notes: "Coba fast track G2" }),
    },
    umkmCookie
  );
  assert.equal(fastTrackG2.status, 400);

  // Invalid screening weights (90%) -> MUST fail with 400
  const badWeights = await req(
    `/api/projects/${newProjId}/screening`,
    {
      method: "POST",
      body: JSON.stringify({
        criteria: [
          { name: "Teknis", weightPercent: 50 },
          { name: "Pasar", weightPercent: 40 },
        ],
      }),
    },
    umkmCookie
  );
  assert.equal(badWeights.status, 400);

  // Valid screening weights (100%) -> 201
  const goodWeights = await req(
    `/api/projects/${newProjId}/screening`,
    {
      method: "POST",
      body: JSON.stringify({
        criteria: [
          { name: "Teknis", weightPercent: 60 },
          { name: "Pasar", weightPercent: 40 },
        ],
      }),
    },
    umkmCookie
  );
  assert.equal(goodWeights.status, 201);
  console.log("   OK: Gate 1 -> Gate 2 & 100% weight validation verified.");

  console.log("6. Testing Gate 6 PASS_GO -> Stage 7 Gov Launch ACC & Rollback...");
  // Pass Gate 6 on p2 -> unlocks Stage 7
  const g6Pass = await req(
    `/api/projects/${p2.id}/gate`,
    {
      method: "POST",
      body: JSON.stringify({
        stageNo: 6,
        decision: "PASS_GO",
        notes: "Uji pasar terpenuhi, lanjut ke verifikasi izin peluncuran.",
      }),
    },
    umkmCookie
  );
  assert.equal(g6Pass.status, 200);

  // UMKM trying to approve Launch (Gate 7 PASS_GO) MUST fail with HTTP 403!
  const umkmLaunchForbidden = await req(
    `/api/projects/${p2.id}/gate`,
    {
      method: "POST",
      body: JSON.stringify({
        stageNo: 7,
        decision: "PASS_GO",
        notes: "UMKM coba ACC peluncuran sendiri",
      }),
    },
    umkmCookie
  );
  assert.equal(umkmLaunchForbidden.status, 403);

  // Pemerintah approves Launch (Gate 7 PASS_GO) -> 200 LAUNCHED!
  const govLaunchAcc = await req(
    `/api/projects/${p2.id}/gate`,
    {
      method: "POST",
      body: JSON.stringify({
        stageNo: 7,
        decision: "PASS_GO",
        notes: "Izin lengkap diverifikasi Pemerintah, produk disetujui rilis.",
      }),
    },
    govCookie
  );
  assert.equal(govLaunchAcc.status, 200);

  const analyticsRes = await req("/api/analytics", {}, akCookie);
  assert.equal(analyticsRes.status, 200);
  assert.ok(analyticsRes.json.macroSummary.totalProjects >= 3);
  assert.equal(analyticsRes.json.empiricalReference.mediationPath.beta, 0.591);
  console.log("   OK: Anti-fast-track, Gov Launch ACC (Gate 7), & Macro Dashboard verified.");

  console.log("7. Testing MCE Survey per-project lock (201 once, 409 duplicate, 201 other project)...");
  const mce1 = await req(
    "/api/feedback",
    {
      method: "POST",
      body: JSON.stringify({
        projectId: p1.id,
        feedbackType: "MCE_SURVEY",
        rating: 5,
        answers: { coordination: 5, communication: 5, trust: 4, knowledge_sharing: 5, satisfaction: 5 },
      }),
    },
    akCookie
  );
  assert.equal(mce1.status, 201);

  const mceDup = await req(
    "/api/feedback",
    {
      method: "POST",
      body: JSON.stringify({
        projectId: p1.id,
        feedbackType: "MCE_SURVEY",
        rating: 5,
        answers: { coordination: 4, communication: 4, trust: 4, knowledge_sharing: 4, satisfaction: 4 },
      }),
    },
    akCookie
  );
  assert.equal(mceDup.status, 409);

  const mceOther = await req(
    "/api/feedback",
    {
      method: "POST",
      body: JSON.stringify({
        projectId: p2.id,
        feedbackType: "MCE_SURVEY",
        rating: 5,
        answers: { coordination: 5, communication: 4, trust: 5, knowledge_sharing: 4, satisfaction: 5 },
      }),
    },
    akCookie
  );
  assert.equal(mceOther.status, 201);
  console.log("   OK: MCE survey locks per project (409 on repeat) while allowing other projects.");

  console.log("8. Testing Profile Edit, Auto-Issued TTE Certificate, Gov Cert Console, Supplier Stock & R&D Analytics...");
  const profGet = await req("/api/auth/profile", {}, umkmCookie);
  assert.equal(profGet.status, 200);
  const profPatch = await req(
    "/api/auth/profile",
    {
      method: "PATCH",
      body: JSON.stringify({
        fullName: profGet.json.user.fullName,
        phone: "081234567890",
        districtRegency: "Kabupaten Garut, Jawa Barat",
      }),
    },
    umkmCookie
  );
  assert.equal(profPatch.status, 200);

  const certsRes = await req(`/api/certificates?projectId=${p2.id}`, {}, umkmCookie);
  assert.equal(certsRes.status, 200);
  assert.ok(certsRes.json.certificates.length >= 1, "Expected auto-issued TTE certificate after Gov Launch ACC");
  assert.ok(certsRes.json.certificates[0].digitalSignatureHash.length === 64);

  const govCertBlocked = await req("/api/admin/certifications", {}, umkmCookie);
  assert.equal(govCertBlocked.status, 403);
  const govCertOk = await req("/api/admin/certifications", {}, govCookie);
  assert.equal(govCertOk.status, 200);
  assert.ok(Array.isArray(govCertOk.json.records));

  const matsRes = await req("/api/materials?mine=true", {}, sup1Cookie);
  assert.equal(matsRes.status, 200);
  if (matsRes.json.materials?.[0]) {
    const matUpd = await req(
      "/api/materials",
      {
        method: "PATCH",
        body: JSON.stringify({ materialId: matsRes.json.materials[0].id, stockStatus: "AVAILABLE" }),
      },
      sup1Cookie
    );
    assert.equal(matUpd.status, 200);
  }
  const supContracts = await req("/api/supplier/contracts", {}, sup1Cookie);
  assert.equal(supContracts.status, 200);
  assert.ok(Array.isArray(supContracts.json.contracts));

  assert.ok(Array.isArray(analyticsRes.json.innovationClusters));
  assert.ok(Array.isArray(analyticsRes.json.pilotDataset));
  assert.equal(analyticsRes.json.modelStructure.hypotheses.length, 5);
  console.log("   OK: Profile, TTE Certificate, Gov Console, Supplier Contracts & R&D Analytics verified.");

  console.log("\nALL VERIFICATION CHECKS PASSED!");
}

main().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
