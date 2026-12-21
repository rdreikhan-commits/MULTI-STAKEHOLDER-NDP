import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { encryptFinancialField, hashRespondentId } from "../src/lib/crypto";
import { NPD_STAGES_META, OFFICIAL_ROLES, MCE_ITEMS } from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding SIM-NPD UMKM (Revisi 5 Stakeholder)...");

  // Clear existing data in safe order
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.forumPost.deleteMany();
  await prisma.forumThread.deleteMany();
  await prisma.npdPerformanceMetric.deleteMany();
  await prisma.feedback.deleteMany();
  await prisma.eventRegistration.deleteMany();
  await prisma.event.deleteMany();
  await prisma.policyAnnouncement.deleteMany();
  await prisma.labTestCertification.deleteMany();
  await prisma.prototype.deleteMany();
  await prisma.sampleShipment.deleteMany();
  await prisma.projectFinancial.deleteMany();
  await prisma.supplierQuote.deleteMany();
  await prisma.rawMaterial.deleteMany();
  await prisma.conceptTest.deleteMany();
  await prisma.productConcept.deleteMany();
  await prisma.ideaEvaluation.deleteMany();
  await prisma.screeningCriterion.deleteMany();
  await prisma.idea.deleteMany();
  await prisma.stageGateHistory.deleteMany();
  await prisma.npdStage.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.npdProject.deleteMany();
  await prisma.masterData.deleteMany();
  await prisma.stakeholderProfile.deleteMany();
  await prisma.umkmProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();

  // 1. Roles (EXACTLY 5 OFFICIAL ROLES)
  const roleMap = new Map<string, number>();
  for (const r of OFFICIAL_ROLES) {
    const created = await prisma.role.create({
      data: {
        code: r.code,
        name: r.name,
        description: r.description,
        isPlatformAdmin: r.isPlatformAdmin,
      },
    });
    roleMap.set(r.code, created.id);
  }

  const demoPasswordHash = await bcrypt.hash("Demo1234!", 10);

  // 2. Users (5 Demo Active + 1 Competitor Supplier + 1 Pending UMKM)
  const umkmUser = await prisma.user.create({
    data: {
      roleId: roleMap.get("ROLE_UMKM")!,
      email: "umkm@demo.id",
      passwordHash: demoPasswordHash,
      fullName: "H. Ahmad Fauzi (Sentra Kulit Sukaregang)",
      phone: "081221001101",
      status: "ACTIVE",
      otpVerifiedAt: new Date("2026-01-10T08:00:00Z"),
      verifiedAt: new Date("2026-01-10T09:00:00Z"),
    },
  });

  const akademisiUser = await prisma.user.create({
    data: {
      roleId: roleMap.get("ROLE_AKADEMISI")!,
      email: "akademisi@demo.id",
      passwordHash: demoPasswordHash,
      fullName: "Dr. Eng. Rina Kusumawati, M.T. (UII)",
      phone: "081221001102",
      status: "ACTIVE",
      otpVerifiedAt: new Date("2026-01-10T08:00:00Z"),
      verifiedAt: new Date("2026-01-10T09:00:00Z"),
    },
  });

  const konsumenUser = await prisma.user.create({
    data: {
      roleId: roleMap.get("ROLE_KONSUMEN")!,
      email: "konsumen@demo.id",
      passwordHash: demoPasswordHash,
      fullName: "Nanda Pratama (Komunitas Pengguna Produk Kulit)",
      phone: "081221001103",
      status: "ACTIVE",
      otpVerifiedAt: new Date("2026-01-11T08:00:00Z"),
    },
  });

  const pemerintahUser = await prisma.user.create({
    data: {
      roleId: roleMap.get("ROLE_PEMERINTAH")!,
      email: "pemerintah@demo.id",
      passwordHash: demoPasswordHash,
      fullName: "Drs. Hendra Wijaya, M.Si. (Diskop UKM Perindag Garut)",
      phone: "081221001104",
      status: "ACTIVE",
      otpVerifiedAt: new Date("2026-01-05T08:00:00Z"),
      verifiedAt: new Date("2026-01-05T08:00:00Z"),
    },
  });

  const supplierUser = await prisma.user.create({
    data: {
      roleId: roleMap.get("ROLE_SUPPLIER")!,
      email: "supplier@demo.id",
      passwordHash: demoPasswordHash,
      fullName: "Dedi Kurniawan (PT Samak Kulit Garut Lestari)",
      phone: "081221001105",
      status: "ACTIVE",
      otpVerifiedAt: new Date("2026-01-09T08:00:00Z"),
      verifiedAt: new Date("2026-01-09T10:00:00Z"),
      verifiedBy: pemerintahUser.id,
    },
  });

  const supplier2User = await prisma.user.create({
    data: {
      roleId: roleMap.get("ROLE_SUPPLIER")!,
      email: "supplier2@demo.id",
      passwordHash: demoPasswordHash,
      fullName: "CV Penyamakan & Aksesoris Priangan",
      phone: "081221001106",
      status: "ACTIVE",
      otpVerifiedAt: new Date("2026-01-09T08:00:00Z"),
      verifiedAt: new Date("2026-01-09T11:00:00Z"),
      verifiedBy: pemerintahUser.id,
    },
  });

  const pendingUmkmUser = await prisma.user.create({
    data: {
      roleId: roleMap.get("ROLE_UMKM")!,
      email: "umkm.baru@garut.id",
      passwordHash: demoPasswordHash,
      fullName: "Siti Aminah (Tarogong Leather Craft)",
      phone: "081322009988",
      status: "PENDING_VERIFICATION",
    },
  });

  // 3. Profiles
  await prisma.umkmProfile.createMany({
    data: [
      {
        userId: umkmUser.id,
        businessName: "CV Kulit Sukaregang Mandiri",
        nibNumber: "9120201884512",
        businessScale: "KECIL",
        sector: "Kerajinan Kulit & Fesyen",
        hasNpdExperience: true,
        districtRegency: "Kabupaten Garut, Jawa Barat",
        address: "Jl. Ahmad Yani No. 214, Sentra Kulit Sukaregang, Kec. Garut Kota",
        legalDocUrl: "/docs/nib-sukaregang-mandiri.pdf",
      },
      {
        userId: pendingUmkmUser.id,
        businessName: "Tarogong Leather Craft",
        nibNumber: "9120304412901",
        businessScale: "MIKRO",
        sector: "Kerajinan Kulit & Fesyen",
        hasNpdExperience: false,
        districtRegency: "Kabupaten Garut, Jawa Barat",
        address: "Jl. Raya Samarang No. 45, Kec. Tarogong Kidul, Kab. Garut",
        legalDocUrl: "/docs/nib-tarogong-craft.pdf",
      },
    ],
  });

  await prisma.stakeholderProfile.createMany({
    data: [
      {
        userId: akademisiUser.id,
        institutionName: "Fakultas Teknologi Industri - Universitas Islam Indonesia (UII)",
        identifierType: "NIDN",
        identifierNumber: "0514088201",
        expertiseOrCategory: "Rekayasa Industri, Ergonomi Produk & Manajemen Inovasi UKM",
        districtRegency: "Sleman, DI Yogyakarta / Mitra Riset Garut",
        supportingDocUrl: "/docs/surat-tugas-uii.pdf",
      },
      {
        userId: konsumenUser.id,
        institutionName: "Komunitas Konsumen Produk Kreatif Jawa Barat",
        identifierType: "KTP",
        identifierNumber: "3205012004950003",
        expertiseOrCategory: "Early Adopter Produk Kulit & Aksesoris Harian",
        districtRegency: "Kabupaten Garut & Bandung",
      },
      {
        userId: pemerintahUser.id,
        institutionName: "Dinas Koperasi, UKM, dan Perindustrian Kabupaten Garut",
        identifierType: "NIP",
        identifierNumber: "197504122001121002",
        expertiseOrCategory: "Pembinaan IKM Kulit, Fasilitasi SNI/Halal & Pameran Daerah",
        districtRegency: "Kabupaten Garut, Jawa Barat",
        supportingDocUrl: "/docs/sk-diskop-garut.pdf",
      },
      {
        userId: supplierUser.id,
        institutionName: "PT Samak Kulit Garut Lestari",
        identifierType: "SIUP",
        identifierNumber: "503/0142/SIUP-PM/2023",
        expertiseOrCategory: "Kulit Sapi Vegetable Tanned, Pull-Up & Aksesoris Logam Kuningan",
        districtRegency: "Kabupaten Garut, Jawa Barat",
        supportingDocUrl: "/docs/siup-samak-lestari.pdf",
      },
      {
        userId: supplier2User.id,
        institutionName: "CV Penyamakan & Aksesoris Priangan",
        identifierType: "SIUP",
        identifierNumber: "503/0299/SIUP-PK/2024",
        expertiseOrCategory: "Kulit Domba Garut Premium, Resleting YKK & Hardware Tas",
        districtRegency: "Kabupaten Garut, Jawa Barat",
      },
    ],
  });

  // 4. Master Data
  await prisma.masterData.createMany({
    data: [
      { category: "SECTOR", code: "LEATHER_FASHION", label: "Kerajinan Kulit & Fesyen", valueJson: JSON.stringify({ region: "Garut" }), sortOrder: 1 },
      { category: "SECTOR", code: "LEATHER_FOOTWEAR", label: "Alas Kaki & Sepatu Kulit", valueJson: JSON.stringify({ region: "Garut" }), sortOrder: 2 },
      { category: "SECTOR", code: "CREATIVE_CRAFT", label: "Kriya & Aksesoris Kreatif", valueJson: JSON.stringify({ region: "Jawa Barat" }), sortOrder: 3 },
      { category: "REGULATION", code: "SNI_LEATHER", label: "SNI 06-4593 Kulit Jadi & Uji Tarik", valueJson: JSON.stringify({ mandatory: true }), sortOrder: 1 },
      { category: "REGULATION", code: "HALAL_BPJPH", label: "Sertifikasi Halal BPJPH (Non-Babi)", valueJson: JSON.stringify({ mandatory: true }), sortOrder: 2 },
      { category: "UNIT", code: "SQFT", label: "Square Feet (sqft)", valueJson: JSON.stringify({ abbr: "sqft" }), sortOrder: 1 },
      { category: "UNIT", code: "PCS", label: "Pieces (pcs)", valueJson: JSON.stringify({ abbr: "pcs" }), sortOrder: 2 },
      { category: "UNIT", code: "METER", label: "Meter (m)", valueJson: JSON.stringify({ abbr: "m" }), sortOrder: 3 },
      { category: "WEIGHT_DEFAULT", code: "TECH_FEASIBILITY", label: "Kelayakan Teknis & R&D", valueJson: JSON.stringify({ defaultWeight: 30 }), sortOrder: 1 },
      { category: "WEIGHT_DEFAULT", code: "MARKET_DEMAND", label: "Potensi Permintaan Pasar", valueJson: JSON.stringify({ defaultWeight: 35 }), sortOrder: 2 },
      { category: "WEIGHT_DEFAULT", code: "SUPPLY_READINESS", label: "Kesiapan Bahan Baku", valueJson: JSON.stringify({ defaultWeight: 20 }), sortOrder: 3 },
      { category: "WEIGHT_DEFAULT", code: "REGULATION_FIT", label: "Kepatuhan Regulasi & Halal", valueJson: JSON.stringify({ defaultWeight: 15 }), sortOrder: 4 },
      ...MCE_ITEMS.map((item, idx) => ({
        category: "MCE_ITEM",
        code: item.key.toUpperCase(),
        label: item.label,
        valueJson: JSON.stringify({ scaleMax: 5 }),
        sortOrder: idx + 1,
      })),
    ],
  });

  // 5. Raw Materials Catalog (Supplier)
  const matVegTan = await prisma.rawMaterial.create({
    data: {
      supplierId: supplierUser.id,
      materialCode: "MAT-GRT-001",
      name: "Kulit Sapi Pull-Up Eco-Vegetable Tanned",
      category: "Kulit Jadi Ramah Lingkungan",
      specifications: "Ketebalan 1.4–1.6 mm, penyamakan nabati ekstrak mimosa bebas krom VI, warna Havana Brown & Tan.",
      unit: "sqft",
      minOrderQty: 150,
      unitPriceEst: 38500,
      leadTimeDays: 7,
      stockStatus: "AVAILABLE",
      isEcoCertified: true,
    },
  });

  const matHardware = await prisma.rawMaterial.create({
    data: {
      supplierId: supplierUser.id,
      materialCode: "MAT-GRT-002",
      name: "Aksesoris Buckle & D-Ring Kuningan Anti-Karat",
      category: "Hardware & Logam",
      specifications: "Solid brass brushed finish 25mm, ketahanan beban tarik > 45 kg.",
      unit: "pcs",
      minOrderQty: 200,
      unitPriceEst: 12500,
      leadTimeDays: 5,
      stockStatus: "AVAILABLE",
      isEcoCertified: false,
    },
  });

  const matSheepSkin = await prisma.rawMaterial.create({
    data: {
      supplierId: supplier2User.id,
      materialCode: "MAT-PRG-003",
      name: "Kulit Domba Garut Aniline Ringan (0.7 mm)",
      category: "Kulit Jadi Jaket & Dompet",
      specifications: "Lentur, tekstur pori halus khas Garut, tahan abrasi ringan, cocok untuk jaket touring & lining.",
      unit: "sqft",
      minOrderQty: 200,
      unitPriceEst: 44000,
      leadTimeDays: 10,
      stockStatus: "AVAILABLE",
      isEcoCertified: true,
    },
  });

  // ============================================================================
  // PROYEK 1: NPD-2027-0001 (Tahap 4 - Analisis Bisnis)
  // ============================================================================
  const p1 = await prisma.npdProject.create({
    data: {
      projectCode: "NPD-2027-0001",
      title: "Tas Selempang Kulit Eco-Tanned Modifikasi",
      description:
        "Pengembangan tas selempang harian berbahan kulit sapi penyamakan nabati (eco-tanned) Sukaregang dengan kompartemen modular anti-air untuk pekerja muda urban.",
      sector: "Kerajinan Kulit & Fesyen",
      ownerUmkmId: umkmUser.id,
      status: "ACTIVE",
      currentStageNo: 4,
      targetReleaseDate: new Date("2027-06-30T00:00:00Z"),
      initialBudget: 45000000,
    },
  });

  await prisma.projectMember.createMany({
    data: [
      { projectId: p1.id, userId: akademisiUser.id, roleInProject: "Peneliti R&D & Uji Mutu", raciCode: "R", invitationStatus: "ACCEPTED", invitedBy: umkmUser.id, respondedAt: new Date("2026-10-02T09:00:00Z") },
      { projectId: p1.id, userId: supplierUser.id, roleInProject: "Pemasok Kulit Eco-Tanned", raciCode: "R", invitationStatus: "ACCEPTED", invitedBy: umkmUser.id, respondedAt: new Date("2026-10-02T10:00:00Z") },
      { projectId: p1.id, userId: supplier2User.id, roleInProject: "Pemasok Alternatif Hardware", raciCode: "R", invitationStatus: "ACCEPTED", invitedBy: umkmUser.id, respondedAt: new Date("2026-10-03T10:00:00Z") },
      { projectId: p1.id, userId: pemerintahUser.id, roleInProject: "Pembina Regulasi & Insentif", raciCode: "C", invitationStatus: "ACCEPTED", invitedBy: umkmUser.id, respondedAt: new Date("2026-10-02T11:00:00Z") },
    ],
  });

  for (const s of NPD_STAGES_META) {
    const status = s.stageNo < 4 ? "COMPLETED" : s.stageNo === 4 ? "IN_PROGRESS" : "LOCKED";
    await prisma.npdStage.create({
      data: {
        projectId: p1.id,
        stageNo: s.stageNo,
        stageName: s.name,
        status,
        versionNo: "v1.0",
        slaDueAt: s.stageNo === 4 ? new Date("2026-12-28T17:00:00Z") : null,
        completedAt: s.stageNo < 4 ? new Date(`2026-10-${10 + s.stageNo * 5}T12:00:00Z`) : null,
      },
    });
  }

  await prisma.stageGateHistory.createMany({
    data: [
      { projectId: p1.id, stageNo: 1, versionNo: "v1.0", decision: "PASS_GO", decidedBy: umkmUser.id, notes: "Ide tas eco-tanned disetujui lanjut ke penyaringan ide.", decidedAt: new Date("2026-10-15T12:00:00Z") },
      { projectId: p1.id, stageNo: 2, versionNo: "v1.0", decision: "PASS_GO", decidedBy: umkmUser.id, notes: "Skor weighted 4.42/5.00, bebas risiko pasokan & regulasi.", decidedAt: new Date("2026-10-20T12:00:00Z") },
      { projectId: p1.id, stageNo: 3, versionNo: "v1.0", decision: "PASS_GO", decidedBy: umkmUser.id, notes: "Uji konsep memperoleh rata-rata preferensi 4.6/5 dari responden.", decidedAt: new Date("2026-10-25T12:00:00Z") },
    ],
  });

  const p1Criteria = [
    { name: "Kelayakan Teknis & R&D", weightPercent: 30 },
    { name: "Potensi Permintaan Pasar", weightPercent: 35 },
    { name: "Kesiapan Bahan Baku", weightPercent: 20 },
    { name: "Kepatuhan Regulasi & Halal", weightPercent: 15 },
  ];
  const createdP1Criteria = [];
  for (const c of p1Criteria) {
    createdP1Criteria.push(
      await prisma.screeningCriterion.create({
        data: { projectId: p1.id, name: c.name, weightPercent: c.weightPercent, createdBy: umkmUser.id },
      })
    );
  }

  const p1Idea = await prisma.idea.create({
    data: {
      projectId: p1.id,
      authorId: konsumenUser.id,
      sourceType: "COCREATION",
      title: "Tas Selempang Kulit Eco-Tanned dengan Kompartemen Tablet 11 Inci",
      description: "Desain slim-ergonomic dari kulit penyamakan nabati Sukaregang dengan pelapis dalam anti-air dan pengunci magnetik.",
      targetSegment: "Profesional Muda & Mahasiswa (22–35 tahun)",
      materialRef: "MAT-GRT-001",
      rdFeasibilityScore: 4.5,
      rdNotes: "Pola jahitan ganda dan lining ripstop layak diproduksi mesin jahit post-bed UMKM.",
      supplyAvailable: true,
      supplyNotes: "Stok kulit nabati mimosa aman hingga 1.500 sqft/bulan.",
      regulationNotes: "Memenuhi kriteria bebas krom VI dan bahan baku bersertifikat halal.",
      riskFlag: "NONE",
      weightedScore: 4.45,
      status: "APPROVED",
    },
  });

  const scoresP1 = [4.5, 4.6, 4.3, 4.2];
  for (let i = 0; i < createdP1Criteria.length; i++) {
    await prisma.ideaEvaluation.create({
      data: {
        ideaId: p1Idea.id,
        criterionId: createdP1Criteria[i].id,
        evaluatorId: akademisiUser.id,
        score: scoresP1[i],
        notes: "Layak secara ilmiah dan ergonomi.",
      },
    });
  }

  const p1Concept = await prisma.productConcept.create({
    data: {
      projectId: p1.id,
      versionNo: "v1.0",
      title: "Konsep Sukaregang Urban Sling v1.0",
      conceptSummary: "Tas selempang 28×19×8 cm, bobot 520g, tersedia varian Havana Brown dan Espresso Black.",
      variantsJson: JSON.stringify([
        { name: "Varian A — Havana Tan", strap: "Webbing + Leather Pad", clasp: "Solid Brass" },
        { name: "Varian B — Espresso Matte", strap: "Full Leather Strap", clasp: "Magnetic Gunmetal" },
      ]),
      technicalSpecs: "Benang nilon bonded #30, toleransi jahit ±1.0 mm, busa EVA 4mm pada slot tablet.",
      materialSpecs: "Kulit Sapi Pull-Up Eco-Tanned 1.4–1.6 mm + Lining Ripstop Water-Repellent.",
      authorId: umkmUser.id,
      coDesignNotes: "Akademisi menyarankan sudut melengkung R18 untuk mengurangi abrasi tepi; Supplier menyetujui finishing wax alami.",
    },
  });

  const p1Test = await prisma.conceptTest.create({
    data: {
      projectId: p1.id,
      conceptId: p1Concept.id,
      testType: "CONCEPT_TEST",
      title: "Survei Uji Konsep Tas Selempang Eco-Tanned v1.0",
      description: "Evaluasi preferensi desain, varian warna, dan kesediaan membayar (WTP) dari calon konsumen.",
      questionnaireSchemaJson: JSON.stringify([
        { id: "q1", label: "Kesesuaian desain dengan kebutuhan harian (1–5)", type: "rating" },
        { id: "q2", label: "Varian warna pilihan", type: "choice", options: ["Havana Tan", "Espresso Matte"] },
        { id: "q3", label: "Rentang harga wajar", type: "choice", options: ["Rp 350rb–450rb", "Rp 450rb–550rb"] },
      ]),
      isPublic: true,
      status: "OPEN",
      createdBy: akademisiUser.id,
    },
  });

  // Anonymized concept responses
  await prisma.feedback.createMany({
    data: [
      {
        projectId: p1.id,
        conceptTestId: p1Test.id,
        feedbackType: "CONCEPT_RESPONSE",
        respondentHash: hashRespondentId(konsumenUser.id),
        respondentRole: "ROLE_KONSUMEN",
        rating: 5,
        convertedToBuy: true,
        answersJson: JSON.stringify({ q1: 5, q2: "Havana Tan", q3: "Rp 450rb–550rb" }),
        comment: "Varian Havana Tan sangat menarik karena tekstur eco-tanned terlihat autentik.",
      },
      {
        projectId: p1.id,
        conceptTestId: p1Test.id,
        feedbackType: "CONCEPT_RESPONSE",
        respondentHash: hashRespondentId("anon-resp-2"),
        respondentRole: "ROLE_KONSUMEN",
        rating: 4,
        convertedToBuy: true,
        answersJson: JSON.stringify({ q1: 4, q2: "Espresso Matte", q3: "Rp 350rb–450rb" }),
        comment: "Tambahkan saku cepat di bagian belakang untuk kartu e-money.",
      },
    ],
  });

  // 2 Isolated Supplier Quotes (for competitive isolation demo!)
  await prisma.supplierQuote.createMany({
    data: [
      {
        projectId: p1.id,
        supplierId: supplierUser.id,
        materialId: matVegTan.id,
        quoteType: "BUSINESS_ANALYSIS",
        unitPrice: 37000,
        moq: 150,
        leadTimeDays: 7,
        monthlyCapacity: 1500,
        qualityGuarantee: "Sertifikat bebas krom VI & garansi retur cacat mayor",
        notes: "Harga khusus kolaborasi NPD UMKM Sukaregang untuk minimal 150 sqft.",
        status: "SHORTLISTED",
      },
      {
        projectId: p1.id,
        supplierId: supplier2User.id,
        materialId: matSheepSkin.id,
        quoteType: "BUSINESS_ANALYSIS",
        unitPrice: 41500,
        moq: 100,
        leadTimeDays: 6,
        monthlyCapacity: 900,
        qualityGuarantee: "Grade A sortasi manual",
        notes: "Penawaran kompetitor B (terisolasi dari PT Samak Kulit Garut Lestari).",
        status: "SUBMITTED",
      },
    ],
  });

  // AES-256-GCM Encrypted Project Financials
  await prisma.projectFinancial.create({
    data: {
      projectId: p1.id,
      hppEncrypted: encryptFinancialField("238000"),
      bepUnitsEncrypted: encryptFinancialField("85"),
      sellingPriceEncrypted: encryptFinancialField("465000"),
      marginPercentEncrypted: encryptFinancialField("48.8"),
      costRiskNotesEncrypted: encryptFinancialField(
        "Sensitivitas kurs pada aksesoris kuningan impor ±6%; mitigasi dengan kontrak harga 6 bulan bersama PT Samak Kulit."
      ),
      marketingStrategyJson: JSON.stringify({
        segment: "Profesional muda & kreatif usia 22–35 tahun di Jabodetabek dan Bandung",
        positioning: "Eco-Crafted Heritage Leather dari Sukaregang Garut",
        channels: ["Shopee Mall / Tokopedia", "Instagram Direct & TikTok Shop", "Galeri Oleh-Oleh Kulit Garut"],
        recommendedPrice: "Rp 449.000 – Rp 479.000",
        academicAdvisorNotes: "Gunakan storytelling penyamakan nabati bebas limbah krom untuk meningkatkan perceived value 18%.",
      }),
      updatedBy: umkmUser.id,
    },
  });

  // ============================================================================
  // PROYEK 2: NPD-2027-0002 (Tahap 6 - Uji Pasar, Siap Demo Dual Rollback Gate 6)
  // ============================================================================
  const p2 = await prisma.npdProject.create({
    data: {
      projectCode: "NPD-2027-0002",
      title: "Dompet Kulit RFID Minimalis Garut",
      description:
        "Dompet bifold ultra-tipis berbahan kulit sapi Garut dengan lapisan pelindung sinyal RFID 13.56 MHz dan slot akses cepat.",
      sector: "Kerajinan Kulit & Fesyen",
      ownerUmkmId: umkmUser.id,
      status: "ACTIVE",
      currentStageNo: 6,
      targetReleaseDate: new Date("2027-04-15T00:00:00Z"),
      initialBudget: 28000000,
    },
  });

  await prisma.projectMember.createMany({
    data: [
      { projectId: p2.id, userId: akademisiUser.id, roleInProject: "Evaluator Uji Mutu & Uji Pasar", raciCode: "R", invitationStatus: "ACCEPTED", invitedBy: umkmUser.id, respondedAt: new Date("2026-08-02T09:00:00Z") },
      { projectId: p2.id, userId: supplierUser.id, roleInProject: "Pemasok Kulit & Foil RFID", raciCode: "R", invitationStatus: "ACCEPTED", invitedBy: umkmUser.id, respondedAt: new Date("2026-08-02T10:00:00Z") },
      { projectId: p2.id, userId: pemerintahUser.id, roleInProject: "Verifikator SNI & Halal", raciCode: "C", invitationStatus: "ACCEPTED", invitedBy: umkmUser.id, respondedAt: new Date("2026-08-03T10:00:00Z") },
    ],
  });

  for (const s of NPD_STAGES_META) {
    const status = s.stageNo < 6 ? "COMPLETED" : s.stageNo === 6 ? "IN_PROGRESS" : "LOCKED";
    await prisma.npdStage.create({
      data: {
        projectId: p2.id,
        stageNo: s.stageNo,
        stageName: s.name,
        status,
        versionNo: s.stageNo >= 5 ? "v1.1" : "v1.0",
        slaDueAt: s.stageNo === 6 ? new Date("2026-12-26T17:00:00Z") : null,
        completedAt: s.stageNo < 6 ? new Date(`2026-09-0${s.stageNo}T12:00:00Z`) : null,
      },
    });
  }

  await prisma.stageGateHistory.createMany({
    data: [
      { projectId: p2.id, stageNo: 1, versionNo: "v1.0", decision: "PASS_GO", decidedBy: umkmUser.id, notes: "Inisiasi dompet RFID disetujui.", decidedAt: new Date("2026-08-05T12:00:00Z") },
      { projectId: p2.id, stageNo: 2, versionNo: "v1.0", decision: "PASS_GO", decidedBy: umkmUser.id, notes: "Lolos screening dengan skor 4.30.", decidedAt: new Date("2026-08-12T12:00:00Z") },
      { projectId: p2.id, stageNo: 3, versionNo: "v1.0", decision: "PASS_GO", decidedBy: umkmUser.id, notes: "Konsep slim bifold diterima.", decidedAt: new Date("2026-08-20T12:00:00Z") },
      { projectId: p2.id, stageNo: 4, versionNo: "v1.0", decision: "PASS_GO", decidedBy: umkmUser.id, notes: "Proyeksi HPP Rp 92.000 dengan harga jual Rp 195.000 dinyatakan layak.", decidedAt: new Date("2026-08-28T12:00:00Z") },
      { projectId: p2.id, stageNo: 5, versionNo: "v1.1", decision: "PASS_GO", decidedBy: umkmUser.id, notes: "Prototipe v1.1 lolos uji blokir sinyal RFID 13.56 MHz dan SNI.", decidedAt: new Date("2026-09-15T12:00:00Z") },
    ],
  });

  await prisma.sampleShipment.create({
    data: {
      projectId: p2.id,
      supplierId: supplierUser.id,
      materialId: matVegTan.id,
      trackingNumber: "JNE-GRT-88291044",
      courierName: "JNE Cargo",
      quantity: 30,
      unit: "sqft",
      status: "RECEIVED",
      requestedBy: umkmUser.id,
      shippedAt: new Date("2026-09-01T08:00:00Z"),
      receivedAt: new Date("2026-09-03T14:30:00Z"),
      notes: "Sampel kulit skiving 0.8 mm untuk dompet RFID sudah diterima baik.",
    },
  });

  const p2Proto = await prisma.prototype.create({
    data: {
      projectId: p2.id,
      versionNo: "v1.1",
      title: "Prototipe Dompet RFID Minimalis v1.1 (Revisi Ketebalan)",
      samplingNotes: "Penipisan tepi lipatan menjadi 0.8 mm dan penambahan foil shielding di kedua sisi.",
      photoUrl: "/images/proto-rfid-v11.jpg",
      progressPercent: 100,
      status: "APPROVED",
      createdBy: umkmUser.id,
    },
  });

  await prisma.labTestCertification.createMany({
    data: [
      {
        projectId: p2.id,
        prototypeId: p2Proto.id,
        recordType: "LAB_QUALITY_TEST",
        title: "Uji Efektivitas Blokir RFID & Kekuatan Jahitan (Lab FTI UII)",
        testedBy: akademisiUser.id,
        resultStatus: "PASSED",
        metricsJson: JSON.stringify({ rfidBlockingRate: "99.4%", stitchPullForceN: 185, thicknessMm: 9.2 }),
        recommendations: "Siap masuk batch uji pasar terbatas 50 unit.",
        certificateRef: "LAB-UII-2026-0912",
      },
      {
        projectId: p2.id,
        prototypeId: p2Proto.id,
        recordType: "HALAL_CHECKLIST",
        title: "Checklist Kepatuhan Halal & SNI Kulit Sapi",
        testedBy: pemerintahUser.id,
        resultStatus: "PASSED",
        metricsJson: JSON.stringify({ halalMaterialVerified: true, sniTensilePass: true }),
        recommendations: "Memenuhi standar label Halal & SNI kerajinan kulit.",
        certificateRef: "CHK-GARUT-2026-441",
      },
    ],
  });

  await prisma.supplierQuote.create({
    data: {
      projectId: p2.id,
      supplierId: supplierUser.id,
      materialId: matVegTan.id,
      quoteType: "MARKET_BATCH",
      unitPrice: 36500,
      moq: 50,
      leadTimeDays: 4,
      monthlyCapacity: 1000,
      qualityGuarantee: "Siap kirim batch uji pasar 50 unit dalam 4 hari kerja",
      status: "ACCEPTED",
    },
  });

  await prisma.projectFinancial.create({
    data: {
      projectId: p2.id,
      hppEncrypted: encryptFinancialField("92000"),
      bepUnitsEncrypted: encryptFinancialField("110"),
      sellingPriceEncrypted: encryptFinancialField("195000"),
      marginPercentEncrypted: encryptFinancialField("52.8"),
      costRiskNotesEncrypted: encryptFinancialField("Kain shielding RFID perlu stok pengaman 3 bulan."),
      marketingStrategyJson: JSON.stringify({
        segment: "Komuter perkantoran & pengguna kartu NFC/e-money",
        positioning: "Keamanan RFID dalam balutan kulit asli Garut",
        channels: ["Tokopedia", "Pameran Dekranasda Garut"],
      }),
      updatedBy: umkmUser.id,
    },
  });

  const p2MarketTest = await prisma.conceptTest.create({
    data: {
      projectId: p2.id,
      testType: "MARKET_TEST",
      title: "Uji Pasar Terbatas Dompet RFID Minimalis (Batch 50 Unit)",
      description: "Uji coba pemakaian nyata selama 14 hari di area Bandung & Garut dengan harga uji Rp 185.000.",
      questionnaireSchemaJson: JSON.stringify([
        { id: "fit", label: "Kenyamanan masuk saku depan (1–5)", type: "rating" },
        { id: "rfid", label: "Performa proteksi kartu RFID/e-money (1–5)", type: "rating" },
        { id: "price_feedback", label: "Kesesuaian harga dengan kualitas", type: "choice", options: ["Sangat Sesuai", "Cukup", "Terlalu Mahal"] },
      ]),
      location: "Garut & Bandung (Offline Pop-up + Online Terbatas)",
      testPrice: 185000,
      unitQuota: 50,
      isPublic: true,
      status: "OPEN",
      createdBy: umkmUser.id,
    },
  });

  await prisma.feedback.createMany({
    data: [
      {
        projectId: p2.id,
        conceptTestId: p2MarketTest.id,
        feedbackType: "MARKET_RESPONSE",
        respondentHash: hashRespondentId(konsumenUser.id),
        respondentRole: "ROLE_KONSUMEN",
        rating: 4,
        convertedToBuy: true,
        answersJson: JSON.stringify({ fit: 5, rfid: 5, price_feedback: "Sangat Sesuai" }),
        comment: "Desain tipis nyaman di saku, hanya slot uang kertas agak ketat untuk pecahan baru.",
      },
      {
        projectId: p2.id,
        conceptTestId: p2MarketTest.id,
        feedbackType: "MARKET_RESPONSE",
        respondentHash: hashRespondentId("market-resp-2"),
        respondentRole: "ROLE_KONSUMEN",
        rating: 4,
        convertedToBuy: true,
        answersJson: JSON.stringify({ fit: 4, rfid: 5, price_feedback: "Cukup" }),
        comment: "Proteksi RFID bekerja sangat baik, warna jahitan bisa dibuat lebih kontras.",
      },
      {
        projectId: p2.id,
        conceptTestId: p2MarketTest.id,
        feedbackType: "MARKET_RESPONSE",
        respondentHash: hashRespondentId("market-resp-3"),
        respondentRole: "ROLE_KONSUMEN",
        rating: 3,
        convertedToBuy: false,
        answersJson: JSON.stringify({ fit: 3, rfid: 5, price_feedback: "Terlalu Mahal" }),
        comment: "Kualitas kulit bagus, tetapi perlu kemasan box eksklusif agar sebanding dengan harga.",
      },
    ],
  });

  // ============================================================================
  // PROYEK 3: NPD-2026-0018 (LAUNCHED - Tahap 7 Selesai + Event + Kinerja NPD + MCE)
  // ============================================================================
  const p3 = await prisma.npdProject.create({
    data: {
      projectCode: "NPD-2026-0018",
      title: "Jaket Kulit Touring Ringan",
      description:
        "Jaket kulit domba Garut berbobot ringan dengan ventilasi tersembunyi dan protektor bahu-siku bersertifikat untuk pengendara motor jarak menengah.",
      sector: "Kerajinan Kulit & Fesyen",
      ownerUmkmId: umkmUser.id,
      status: "LAUNCHED",
      currentStageNo: 7,
      targetReleaseDate: new Date("2026-11-15T00:00:00Z"),
      initialBudget: 75000000,
    },
  });

  await prisma.projectMember.createMany({
    data: [
      { projectId: p3.id, userId: akademisiUser.id, roleInProject: "R&D Ergonomi & Evaluasi Kinerja", raciCode: "R", invitationStatus: "ACCEPTED", invitedBy: umkmUser.id, respondedAt: new Date("2026-04-02T09:00:00Z") },
      { projectId: p3.id, userId: supplierUser.id, roleInProject: "Pemasok Kulit & Hardware", raciCode: "R", invitationStatus: "ACCEPTED", invitedBy: umkmUser.id, respondedAt: new Date("2026-04-02T09:30:00Z") },
      { projectId: p3.id, userId: pemerintahUser.id, roleInProject: "Fasilitator Event Peluncuran", raciCode: "A", invitationStatus: "ACCEPTED", invitedBy: umkmUser.id, respondedAt: new Date("2026-04-02T10:00:00Z") },
    ],
  });

  for (const s of NPD_STAGES_META) {
    await prisma.npdStage.create({
      data: {
        projectId: p3.id,
        stageNo: s.stageNo,
        stageName: s.name,
        status: "COMPLETED",
        versionNo: "v1.0",
        completedAt: new Date(`2026-${String(s.stageNo + 3).padStart(2, "0")}-15T12:00:00Z`),
      },
    });
  }

  await prisma.stageGateHistory.create({
    data: {
      projectId: p3.id,
      stageNo: 7,
      versionNo: "v1.0",
      decision: "PASS_GO",
      decidedBy: pemerintahUser.id,
      notes: "Izin edar & sertifikasi diverifikasi Pemerintah. Produk resmi diluncurkan pada Expo Kulit Kab. Garut 2026.",
      decidedAt: new Date("2026-11-15T10:00:00Z"),
    },
  });

  await prisma.idea.create({
    data: {
      projectId: p3.id,
      authorId: umkmUser.id,
      sourceType: "MARKET_TREND",
      title: "Jaket Kulit Domba Garut Protektor Touring Ringan",
      description: "Jaket kulit touring ringan dengan ventilasi tersembunyi dan protektor bahu-siku standar SNI.",
      targetSegment: "Komunitas touring motor & pekerja komuter usia 25–48 tahun",
      materialRef: "Kulit Domba Garut Tipis + Hardware YKK Brass",
      rdFeasibilityScore: 4.7,
      weightedScore: 4.65,
      supplyAvailable: true,
      regulationNotes: "Sesuai standar protektor & SNI tekstil/kulit.",
      status: "APPROVED",
    },
  });

  await prisma.labTestCertification.createMany({
    data: [
      {
        projectId: p3.id,
        testedBy: akademisiUser.id,
        recordType: "LAB_QUALITY_TEST",
        title: "Uji Ketahanan Gesek & Jahitan Jaket Touring",
        resultStatus: "PASSED",
        metricsJson: JSON.stringify({ kekuatanJahitan: "450N", ketahananGesek: "Lolos 1200 siklus" }),
        recommendations: "Lulus uji ketahanan jahitan 450N dan kelenturan kulit domba.",
      },
      {
        projectId: p3.id,
        testedBy: pemerintahUser.id,
        recordType: "DISTRIBUTION_PERMIT",
        title: "Izin Edar & SNI Jaket Touring Sukaregang",
        certificateRef: "SNI-JKT-GRT-2026-018",
        resultStatus: "PASSED",
        metricsJson: JSON.stringify({ verifikator: "Pemerintah Kab. Garut", nomorIzin: "SNI-JKT-GRT-2026-018" }),
        recommendations: "Disetujui untuk peluncuran komersial penuh.",
      },
      {
        projectId: p3.id,
        testedBy: pemerintahUser.id,
        recordType: "INNOVATION_CERTIFICATE",
        title: "Sertifikat Peluncuran & Pencatatan Inovasi: Jaket Kulit Touring Ringan",
        certificateRef: "CERT-HKI-NPD-2026-0018-2026",
        resultStatus: "PASSED",
        metricsJson: JSON.stringify({
          certificateNumber: "CERT-HKI-NPD-2026-0018-2026",
          issuedAt: "2026-11-15T10:00:00.000Z",
          verifierId: pemerintahUser.id,
          signerName: pemerintahUser.fullName,
          signerInstitution: "Dinas Koperasi, UKM, dan Perindustrian Kab. Garut",
          digitalSignatureHash: "9F4E8A1C72B04D36A19E82D7F45C31E8B092D6F4A17C83E950B2F1D4C6E8A701",
        }),
        recommendations:
          "Sertifikat resmi peluncuran produk & pencatatan karya inovasi kolaboratif bertanda tangan elektronik Pemerintah Daerah.",
      },
    ],
  });

  await prisma.supplierQuote.create({
    data: {
      projectId: p3.id,
      supplierId: supplierUser.id,
      materialId: matHardware.id,
      quoteType: "COMMERCIAL_COMMITMENT",
      unitPrice: 11800,
      moq: 300,
      leadTimeDays: 5,
      monthlyCapacity: 2500,
      qualityGuarantee: "Pasokan komersial terjadwal per tanggal 1 & 15 setiap bulan",
      deliverySchedule: "Batch 1: 300 pcs / bulan",
      status: "ACCEPTED",
    },
  });

  await prisma.projectFinancial.create({
    data: {
      projectId: p3.id,
      hppEncrypted: encryptFinancialField("985000"),
      bepUnitsEncrypted: encryptFinancialField("45"),
      sellingPriceEncrypted: encryptFinancialField("1750000"),
      marginPercentEncrypted: encryptFinancialField("43.7"),
      costRiskNotesEncrypted: encryptFinancialField("Harga kulit domba stabil melalui kontrak tahunan dengan koperasi penyamak."),
      marketingStrategyJson: JSON.stringify({
        segment: "Komunitas touring motor & pekerja komuter usia 25–48 tahun",
        positioning: "Jaket Kulit Garut Ringan Berstandar Proteksi",
        channels: ["Pameran Dekranasda", "Website Resmi Sukaregang", "Komunitas Motor Jawa Barat"],
      }),
      updatedBy: umkmUser.id,
    },
  });

  // Event linked to P3
  const launchEvent = await prisma.event.create({
    data: {
      projectId: p3.id,
      organizerId: pemerintahUser.id,
      title: "Garut Leather Innovation Expo & Peluncuran Jaket Touring Ringan",
      description:
        "Pameran produk inovasi UMKM kulit Kabupaten Garut bersama akademisi UII, pemasok material ramah lingkungan, dan komunitas konsumen.",
      location: "Pendopo Kabupaten Garut & Gedung Creative Center Sukaregang",
      eventDate: new Date("2027-01-20T09:00:00Z"),
      quota: 150,
      status: "UPCOMING",
    },
  });

  await prisma.eventRegistration.createMany({
    data: [
      { eventId: launchEvent.id, userId: umkmUser.id, ticketCode: "EVT-GRT-2027-001", attendanceStatus: "REGISTERED" },
      { eventId: launchEvent.id, userId: akademisiUser.id, ticketCode: "EVT-GRT-2027-002", attendanceStatus: "REGISTERED" },
      { eventId: launchEvent.id, userId: konsumenUser.id, ticketCode: "EVT-GRT-2027-003", attendanceStatus: "REGISTERED" },
      { eventId: launchEvent.id, userId: supplierUser.id, ticketCode: "EVT-GRT-2027-004", attendanceStatus: "REGISTERED" },
    ],
  });

  // Post-launch reviews + MCE Surveys across 5 roles for P3
  await prisma.feedback.createMany({
    data: [
      {
        projectId: p3.id,
        feedbackType: "POST_LAUNCH_REVIEW",
        respondentHash: hashRespondentId(konsumenUser.id),
        respondentRole: "ROLE_KONSUMEN",
        rating: 5,
        convertedToBuy: true,
        answersJson: JSON.stringify({ durability: 5, comfort: 5 }),
        comment: "Sangat ringan dipakai berkendara jauh dan sirkulasi udaranya terasa nyaman.",
      },
      {
        projectId: p3.id,
        feedbackType: "POST_LAUNCH_REVIEW",
        respondentHash: hashRespondentId("post-launch-2"),
        respondentRole: "ROLE_KONSUMEN",
        rating: 5,
        convertedToBuy: true,
        answersJson: JSON.stringify({ durability: 5, comfort: 4 }),
        comment: "Jahitan rapi sekali, bangga produk asli Garut bisa bersaing dengan merek impor.",
      },
      {
        projectId: p3.id,
        feedbackType: "MCE_SURVEY",
        respondentHash: hashRespondentId(umkmUser.id),
        respondentRole: "ROLE_UMKM",
        rating: 5,
        answersJson: JSON.stringify({ coordination: 5, communication: 5, trust: 4, knowledge_sharing: 5, satisfaction: 5 }),
        comment: "Kolaborasi dengan UII dan Diskop Garut memangkas waktu pengembangan hampir 30%.",
      },
      {
        projectId: p3.id,
        feedbackType: "MCE_SURVEY",
        respondentHash: hashRespondentId(akademisiUser.id),
        respondentRole: "ROLE_AKADEMISI",
        rating: 5,
        answersJson: JSON.stringify({ coordination: 4, communication: 5, trust: 5, knowledge_sharing: 5, satisfaction: 4 }),
        comment: "Transfer pengetahuan desain ergonomis dan uji lab berjalan lancar.",
      },
      {
        projectId: p3.id,
        feedbackType: "MCE_SURVEY",
        respondentHash: hashRespondentId(supplierUser.id),
        respondentRole: "ROLE_SUPPLIER",
        rating: 4,
        answersJson: JSON.stringify({ coordination: 4, communication: 4, trust: 5, knowledge_sharing: 4, satisfaction: 4 }),
        comment: "Spesifikasi material jelas sejak awal sehingga pengiriman batch berjalan presisi.",
      },
      {
        projectId: p3.id,
        feedbackType: "MCE_SURVEY",
        respondentHash: hashRespondentId(pemerintahUser.id),
        respondentRole: "ROLE_PEMERINTAH",
        rating: 5,
        answersJson: JSON.stringify({ coordination: 5, communication: 4, trust: 5, knowledge_sharing: 4, satisfaction: 5 }),
        comment: "Model kolaborasi digital ini memudahkan kurasi penerima insentif dan fasilitasi pameran.",
      },
      {
        projectId: p3.id,
        feedbackType: "MCE_SURVEY",
        respondentHash: hashRespondentId(konsumenUser.id),
        respondentRole: "ROLE_KONSUMEN",
        rating: 5,
        answersJson: JSON.stringify({ coordination: 4, communication: 5, trust: 4, knowledge_sharing: 5, satisfaction: 5 }),
        comment: "Masukan kami di tahap uji konsep benar-benar diakomodasi pada produk rilis.",
      },
    ],
  });

  await prisma.npdPerformanceMetric.create({
    data: {
      projectId: p3.id,
      evaluatedBy: umkmUser.id,
      timeToMarketDays: 118,
      scoreTimeToMarket: 4.5,
      scoreCostEfficiency: 4.25,
      scoreProductQuality: 4.8,
      scoreMarketAcceptance: 4.65,
      overallNpdScore: 4.55,
      mceAvgIndex: 4.56,
      summaryNotes: "Target peluncuran tercapai 12 hari lebih cepat dari baseline historis dengan tingkat penerimaan pasar tinggi.",
    },
  });

  // 6. Bank Ide Terbuka (Ideasi & Riset Tren)
  await prisma.idea.createMany({
    data: [
      {
        authorId: akademisiUser.id,
        sourceType: "MARKET_TREND",
        title: "Riset Tren Pasar: Tas Kerja Kulit Ramah Lingkungan (Eco-Leather) 2027",
        description: "Pertumbuhan segmen konsumen sadar lingkungan meningkat 24% YoY; kulit penyamakan nabati (mimosa/tannin) berpeluang ekspor.",
        targetSegment: "Konsumen Urban & Ekspor Asia Tenggara",
        rdFeasibilityScore: 4.6,
        rdNotes: "Studi literatur & survei FTI UII menunjukkan kesediaan bayar premium +15%.",
        status: "SUBMITTED",
      },
      {
        authorId: supplierUser.id,
        sourceType: "MATERIAL_INNOVATION",
        title: "Inovasi Material: Kulit Sapi Water-Resistant Wax Finish",
        description: "Formula pelapisan lilin lebah alami untuk ketahanan percikan air hujan tanpa menutup pori kulit.",
        materialRef: "MAT-GRT-001",
        supplyAvailable: true,
        supplyNotes: "Tersedia untuk uji sampling 10 UMKM Garut.",
        status: "SUBMITTED",
      },
    ],
  });

  // 7. Policy Announcements & Incentive Program
  await prisma.policyAnnouncement.createMany({
    data: [
      {
        authorId: pemerintahUser.id,
        category: "INCENTIVE",
        title: "Program Fasilitasi Sertifikasi Halal, SNI & Dana Inovasi IKM Kulit Garut 2027",
        content:
          "Pemerintah Kabupaten Garut membuka kuota hibah pengujian laboratorium dan pendampingan sertifikasi SNI/Halal hingga Rp 15.000.000 per proyek NPD aktif.",
        sector: "Kerajinan Kulit & Fesyen",
        incentiveQuota: "20 UMKM Terkurasi (Maks. Rp 15 Juta/Proyek)",
        applicationsJson: JSON.stringify([
          {
            id: "inc-app-001",
            projectId: p1.id,
            projectCode: "NPD-2027-0001",
            projectTitle: "Tas Selempang Kulit Eco-Tanned Modifikasi",
            umkmId: umkmUser.id,
            umkmName: "CV Kulit Sukaregang Mandiri",
            amountRequested: 12500000,
            proposalSummary: "Bantuan uji lab bebas krom VI dan fasilitasi sertifikasi Halal material kulit nabati.",
            status: "APPROVED",
            reviewerNote: "Disetujui karena selaras dengan agenda IKM Hijau Kab. Garut.",
            createdAt: "2026-11-01T09:00:00Z",
          },
        ]),
        deadlineAt: new Date("2027-03-31T17:00:00Z"),
        isPinned: true,
      },
      {
        authorId: pemerintahUser.id,
        category: "POLICY",
        title: "Kebijakan Prioritas Daerah: Pengurangan Limbah Krom Sentra Sukaregang",
        content:
          "Seluruh proyek pengembangan produk baru sektor kulit didorong beralih ke penyamakan nabati (vegetable tanned) dan pengolahan limbah terpadu.",
        sector: "Kerajinan Kulit & Fesyen",
        isPinned: false,
      },
      {
        authorId: pemerintahUser.id,
        category: "BROADCAST",
        title: "[Broadcast Adm] Jadwal Pemeliharaan & Sinkronisasi Data Katalog Ekosistem",
        content:
          "Seluruh stakeholder diimbau memperbarui profil entitas serta memverifikasi jadwal SLA proyek tahap 4–6 sebelum pameran Januari 2027.",
        isPinned: true,
      },
    ],
  });

  // 8. Forum Threads & Posts (M10)
  const supplyThread = await prisma.forumThread.create({
    data: {
      threadType: "SUPPLY_PUBLIC",
      title: "Diskusi Spesifikasi Kulit Vegetable Tanned & Ketersediaan Kuartal I 2027",
      authorId: supplierUser.id,
      isPinned: true,
    },
  });

  await prisma.forumPost.createMany({
    data: [
      {
        threadId: supplyThread.id,
        authorId: supplierUser.id,
        content: "PT Samak Kulit Garut Lestari siap memasok 1.500 sqft/bulan kulit pull-up eco-tanned ketebalan 1.4–1.6 mm untuk proyek NPD UMKM Sukaregang.",
      },
      {
        threadId: supplyThread.id,
        authorId: akademisiUser.id,
        content: "Apakah tersedia data hasil uji ketahanan gosok (rub fastness) basah dan kering untuk varian warna Havana Brown?",
      },
      {
        threadId: supplyThread.id,
        authorId: umkmUser.id,
        content: "Kami membutuhkan toleransi ketebalan maksimal ±0.1 mm agar konsisten pada proses skiving mesin.",
      },
    ],
  });

  const internalThread = await prisma.forumThread.create({
    data: {
      projectId: p1.id,
      stageNo: 4,
      threadType: "PROJECT_INTERNAL",
      title: "Koordinasi Penawaran Bahan Baku & Strategi Harga NPD-2027-0001",
      authorId: umkmUser.id,
    },
  });

  await prisma.forumPost.create({
    data: {
      threadId: internalThread.id,
      authorId: akademisiUser.id,
      content: "Rekomendasi rentang harga jual optimal berdasarkan survei WTP berada di Rp 449.000 – Rp 479.000.",
    },
  });

  // 9. Notifications (including SLA Alert)
  await prisma.notification.createMany({
    data: [
      {
        userId: umkmUser.id,
        projectId: p2.id,
        notifType: "SLA_ALERT",
        title: "Pengingat SLA Tahap 6 — NPD-2027-0002",
        message: "Tahap Uji Pasar (Dompet Kulit RFID Minimalis) mendekati tenggat SLA. Tinjau hasil uji dan tentukan keputusan Gate 6.",
      },
      {
        userId: pemerintahUser.id,
        notifType: "VERIFICATION",
        title: "1 Akun UMKM Menunggu Verifikasi Legalitas [Adm]",
        message: "Tarogong Leather Craft (NIB 9120304412901) menunggu persetujuan legalitas di antrean Verifikasi Akun.",
      },
      {
        userId: akademisiUser.id,
        projectId: p1.id,
        notifType: "INVITATION",
        title: "Tugas Riset Tahap 4 Aktif — NPD-2027-0001",
        message: "Silakan lengkapi rekomendasi strategi pemasaran untuk Tas Selempang Kulit Eco-Tanned.",
      },
    ],
  });

  // 10. Immutable Audit Logs (including realistic HTTP 403 & HTTP 409 security alerts!)
  await prisma.auditLog.createMany({
    data: [
      {
        actorId: pemerintahUser.id,
        actorRole: "ROLE_PEMERINTAH",
        action: "USER_VERIFICATION_APPROVED",
        entityType: "USER",
        entityId: supplierUser.id,
        httpStatus: 200,
        method: "PATCH",
        path: "/api/admin/users/verify",
        detailsJson: JSON.stringify({ targetEmail: "supplier@demo.id", status: "ACTIVE" }),
        createdAt: new Date("2026-12-10T09:00:00Z"),
      },
      {
        actorId: umkmUser.id,
        actorRole: "ROLE_UMKM",
        action: "STAGE_GATE_DECISION_PASS_GO",
        entityType: "STAGE_GATE",
        entityId: p1.id,
        projectId: p1.id,
        httpStatus: 200,
        method: "POST",
        path: `/api/projects/${p1.id}/gate`,
        detailsJson: JSON.stringify({ stageNo: 3, decision: "PASS_GO", versionNo: "v1.0" }),
        createdAt: new Date("2026-12-12T14:20:00Z"),
      },
      {
        actorId: pemerintahUser.id,
        actorRole: "ROLE_PEMERINTAH",
        action: "STAGE_GATE_AUTHORITY_BLOCKED",
        entityType: "STAGE_GATE",
        entityId: p1.id,
        projectId: p1.id,
        httpStatus: 403,
        method: "POST",
        path: `/api/projects/${p1.id}/gate`,
        detailsJson: JSON.stringify({
          reason: "Simulasi Guardrail: Pemerintah [Adm] dilarang menyetujui Stage-Gate milik UMKM.",
        }),
        createdAt: new Date("2026-12-18T11:05:00Z"),
      },
      {
        actorId: akademisiUser.id,
        actorRole: "ROLE_AKADEMISI",
        action: "STAGE_LOCKED_VIOLATION",
        entityType: "NPD_STAGE",
        projectId: p1.id,
        httpStatus: 409,
        method: "POST",
        path: `/api/projects/${p1.id}/prototypes`,
        detailsJson: JSON.stringify({
          reason: "Simulasi Guardrail: Percobaan menulis ke Tahap 5 saat status tahap masih LOCKED.",
        }),
        createdAt: new Date("2026-12-19T16:40:00Z"),
      },
    ],
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
