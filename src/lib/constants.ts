export type RoleCode =
  | "ROLE_UMKM"
  | "ROLE_AKADEMISI"
  | "ROLE_KONSUMEN"
  | "ROLE_PEMERINTAH"
  | "ROLE_SUPPLIER";

export const OFFICIAL_ROLES: {
  code: RoleCode;
  name: string;
  shortLabel: string;
  isPlatformAdmin: boolean;
  description: string;
  demoEmail: string;
}[] = [
  {
    code: "ROLE_UMKM",
    name: "UMKM (Orchestrator Proyek)",
    shortLabel: "UMKM",
    isPlatformAdmin: false,
    description:
      "Pelaku usaha pemilik proyek NPD, koordinator kolaborasi lintas aktor, dan pemegang hak persetujuan Stage-Gate 1–7.",
    demoEmail: "umkm@demo.id",
  },
  {
    code: "ROLE_AKADEMISI",
    name: "Akademisi (Riset, R&D & Uji Mutu)",
    shortLabel: "Akademisi",
    isPlatformAdmin: false,
    description:
      "Peneliti/institusi perguruan tinggi yang menyediakan riset tren pasar, kelayakan R&D, perancangan uji konsep, strategi pemasaran, dan uji mutu lab.",
    demoEmail: "akademisi@demo.id",
  },
  {
    code: "ROLE_KONSUMEN",
    name: "Konsumen (Co-creation & Umpan Balik)",
    shortLabel: "Konsumen",
    isPlatformAdmin: false,
    description:
      "Responden publik dan pengguna produk yang berpartisipasi dalam co-creation ide, survei uji konsep, uji pasar, serta ulasan pasca-peluncuran.",
    demoEmail: "konsumen@demo.id",
  },
  {
    code: "ROLE_PEMERINTAH",
    name: "Pemerintah [Adm] (Super-Actor & Admin Platform)",
    shortLabel: "Pemerintah [Adm]",
    isPlatformAdmin: true,
    description:
      "Regulator dan fasilitator ekosistem (kebijakan, insentif, sertifikasi, event) sekaligus Administrator Platform (verifikasi legalitas, master data, moderasi, audit log).",
    demoEmail: "pemerintah@demo.id",
  },
  {
    code: "ROLE_SUPPLIER",
    name: "Pemasok / Supplier (Material & Pasokan)",
    shortLabel: "Supplier",
    isPlatformAdmin: false,
    description:
      "Penyedia bahan baku, inovasi material, penawaran harga/MOQ terisolasi, pengiriman sampel fisik, dan komitmen pasokan komersial.",
    demoEmail: "supplier@demo.id",
  },
];

export const NPD_STAGES_META = [
  {
    stageNo: 1,
    name: "Ideasi, Riset & Kebijakan Awal",
    shortName: "Ideasi",
    raci: { UMKM: "A/R", Akademisi: "R", Konsumen: "R/C", Pemerintah: "A/R", Supplier: "R/C" },
    gateLabel: "Gate 1: Persetujuan Inisiasi Ide",
  },
  {
    stageNo: 2,
    name: "Penyaringan Ide (Idea Screening)",
    shortName: "Screening",
    raci: { UMKM: "A/R", Akademisi: "R", Konsumen: "I", Pemerintah: "C", Supplier: "R/C" },
    gateLabel: "Gate 2: Seleksi Weighted Scoring",
  },
  {
    stageNo: 3,
    name: "Pengembangan Konsep & Uji Konsep",
    shortName: "Konsep & Uji",
    raci: { UMKM: "A/R", Akademisi: "R", Konsumen: "R", Pemerintah: "I", Supplier: "R/C" },
    gateLabel: "Gate 3: Validasi Konsep Produk",
  },
  {
    stageNo: 4,
    name: "Analisis Bisnis & Strategi Pemasaran",
    shortName: "Analisis Bisnis",
    raci: { UMKM: "A/R", Akademisi: "R", Konsumen: "C", Pemerintah: "A/R (Insentif)", Supplier: "R" },
    gateLabel: "Gate 4: Kelayakan Bisnis & HPP",
  },
  {
    stageNo: 5,
    name: "Pembuatan Produk / Prototipe",
    shortName: "Prototipe",
    raci: { UMKM: "A/R", Akademisi: "R", Konsumen: "I", Pemerintah: "C", Supplier: "R" },
    gateLabel: "Gate 5: Kesiapan Prototipe & Mutu",
  },
  {
    stageNo: 6,
    name: "Uji Pasar (Market Testing)",
    shortName: "Uji Pasar",
    raci: { UMKM: "A/R", Akademisi: "R", Konsumen: "R", Pemerintah: "C", Supplier: "R" },
    gateLabel: "Gate 6: Evaluasi Uji Pasar (Dual Rollback)",
  },
  {
    stageNo: 7,
    name: "Peluncuran Produk & Event",
    shortName: "Peluncuran",
    raci: { UMKM: "A/R", Akademisi: "C", Konsumen: "R/C", Pemerintah: "A/R", Supplier: "R" },
    gateLabel: "Gate 7: Komersialisasi & Evaluasi M11",
  },
] as const;

export const PLS_SEM_EMPIRICAL_MODEL = {
  stakeholders: [
    {
      code: "X3 / IC",
      role: "UMKM (Internal Collaboration)",
      betaDirect: 0.334,
      tStat: 4.711,
      pValue: "< 0.001",
      oneTailedFlag: false,
      betaIndirect: 0.198,
      dematelD: 3.892,
      dematelR: 3.241,
      dematelDPlusR: 7.133,
      dematelDMinusR: 0.651,
      dematelGroup: "Cause",
      platformRole: "Orchestrator proyek NPD & pemegang izin Stage-Gate 1–7",
    },
    {
      code: "X2 / AC",
      role: "Akademisi (Academic Collaboration)",
      betaDirect: 0.23,
      tStat: 3.142,
      pValue: "0.001",
      oneTailedFlag: false,
      betaIndirect: 0.136,
      dematelD: 3.486,
      dematelR: 2.731,
      dematelDPlusR: 6.217,
      dematelDMinusR: 0.755,
      dematelGroup: "Cause",
      platformRole: "Riset tren, kelayakan R&D, uji konsep, analisis pasar & uji lab",
    },
    {
      code: "X5 / CC",
      role: "Konsumen (Customer Collaboration)",
      betaDirect: 0.192,
      tStat: 3.097,
      pValue: "0.001",
      oneTailedFlag: false,
      betaIndirect: 0.114,
      dematelD: 3.021,
      dematelR: 3.487,
      dematelDPlusR: 6.508,
      dematelDMinusR: -0.466,
      dematelGroup: "Effect",
      platformRole: "Co-creation ide, survei uji konsep, uji pasar & ulasan rilis",
    },
    {
      code: "X1 / GC",
      role: "Pemerintah (Government Collaboration)",
      betaDirect: 0.136,
      tStat: 2.142,
      pValue: "0.016*",
      oneTailedFlag: true,
      betaIndirect: 0.08,
      dematelD: 3.214,
      dematelR: 2.842,
      dematelDPlusR: 6.056,
      dematelDMinusR: 0.372,
      dematelGroup: "Cause",
      platformRole: "Super-Actor & Administrator Platform [Adm], kebijakan, insentif & event",
    },
    {
      code: "X4 / SC",
      role: "Pemasok / Supplier (Supplier Collaboration)",
      betaDirect: 0.134,
      tStat: 1.992,
      pValue: "0.023*",
      oneTailedFlag: true,
      betaIndirect: 0.079,
      dematelD: 2.764,
      dematelR: 3.356,
      dematelDPlusR: 6.12,
      dematelDMinusR: -0.592,
      dematelGroup: "Effect",
      platformRole: "Katalog material, penawaran harga/MOQ terisolasi, sampel & pasokan",
    },
  ],
  mediationPath: {
    label: "Kolaborasi NPD / MCE → Kinerja NPD",
    beta: 0.591,
    tStat: 9.69,
    pValue: "< 0.001",
    r2Mce: 0.608,
    adjR2Mce: 0.595,
    r2Npd: 0.35,
    adjR2Npd: 0.345,
  },
  methodologicalNote:
    "Catatan Metodologis: Nilai p bertanda (*) merupakan hasil uji satu arah yang perlu diverifikasi melalui prosedur bootstrap final; nilai Fuzzy DEMATEL masih merupakan rekapitulasi sementara sebelum verifikasi pakar asli; dan sistem tidak menggunakan bobot fsQCA sintetis.",
};

export const MCE_ITEMS = [
  { key: "coordination", label: "Koordinasi lintas pemangku kepentingan berjalan terstruktur selama proses NPD" },
  { key: "communication", label: "Komunikasi dan pertukaran informasi teknis antar-aktor berlangsung cepat dan jelas" },
  { key: "trust", label: "Terbangun rasa saling percaya dan keadilan hak data antar pihak yang berkolaborasi" },
  { key: "knowledge_sharing", label: "Transfer pengetahuan, teknologi, dan umpan balik pasar terintegrasi ke produk" },
  { key: "satisfaction", label: "Kepuasan keseluruhan terhadap efektivitas ekosistem kolaborasi digital" },
];

export const DISSERTATION_MODEL_H1_H6 = {
  hypotheses: [
    {
      code: "H1",
      construct: "Government Involvement",
      tableCode: "X3",
      target: "Collaborative NPD",
      indicators: ["Dukungan pelatihan", "Insentif dan program pendanaan", "Akses pasar dan kemitraan"],
      platformFeature: "Kebijakan & Insentif, Event Daerah, Verifikasi Legalitas & Izin TTE",
    },
    {
      code: "H2",
      construct: "Akademisi (Academic Involvement)",
      tableCode: "X4",
      target: "Collaborative NPD",
      indicators: ["Kolaborasi riset", "Transfer pengetahuan", "Bimbingan teknis R&D"],
      platformFeature: "Bank Ide & Tren, Uji Konsep, Strategi Pemasaran, Uji Mutu Lab & Klaster R&D",
    },
    {
      code: "H3",
      construct: "UKM Internal Capabilities",
      tableCode: "X5",
      target: "Collaborative NPD",
      indicators: ["Kompetensi SDM", "Infrastruktur digital", "Budaya inovasi"],
      platformFeature: "Orchestrator Proyek NPD, Kalkulator HPP/BEP Enkripsi, Stage-Gate 1–6",
    },
    {
      code: "H4",
      construct: "Supplier Involvement",
      tableCode: "X1",
      target: "Collaborative NPD",
      indicators: ["Keterlibatan dalam desain", "Penyediaan teknologi/material baru", "Komitmen waktu & kualitas"],
      platformFeature: "Katalog Material Real-Time, Penawaran MOQ Terisolasi, Sampel & Kontrak Pasokan",
    },
    {
      code: "H5",
      construct: "Customer Involvement",
      tableCode: "X2",
      target: "Collaborative NPD",
      indicators: ["Partisipasi pengujian produk", "Penyampaian umpan balik", "Keterlibatan ideasi"],
      platformFeature: "Co-Creation Ide, Survei Uji Konsep & Uji Pasar Mobile, Ulasan Katalog Rilis",
    },
  ],
  mediation: {
    code: "Z",
    construct: "Collaborative NPD (MCE)",
    indicators: ["Co-creation antar stakeholder", "Pengambilan keputusan bersama", "Koordinasi dan komunikasi lintas aktor"],
  },
  dependent: {
    code: "H6 / Y",
    construct: "NPD Performance",
    indicators: ["Time to market", "Kualitas produk baru", "Keberhasilan pasar", "Efisiensi biaya"],
  },
};
