import { destinations } from "@/lib/sagara-data";

export type GovernanceRecommendation = {
  id: string;
  category: "Pengembangan" | "Pengendalian" | "Konservasi";
  targetRegion: string;
  title: string;
  identifiedProblem: string;
  supportingIndicators: string[];
  reasoning: string;
  proposedIntervention: string;
  expectedOutcome: string;
  priority: "Tinggi" | "Menengah";
  confidence: "Rendah";
  limitations: string;
};

export function buildRecommendations(): GovernanceRecommendation[] {
  const development = destinations
    .filter((destination) => destination.potential >= 70 && destination.pressure < 50)
    .sort((a, b) => b.potential - a.potential)[0];
  const pressure = [...destinations].sort((a, b) => b.pressure - a.pressure)[0];
  const conservation = destinations
    .filter((destination) => destination.pressure >= 50 && destination.potential >= 65)
    .sort((a, b) => b.pressure - a.pressure)[0];

  if (!development || !pressure || !conservation) {
    throw new Error("Dataset demonstrasi tidak cukup untuk menyusun rekomendasi.");
  }

  return [
    {
      id: "development-opportunity",
      category: "Pengembangan",
      targetRegion: `${development.name}, ${development.district}`,
      title: "Diversifikasi ekowisata berbasis komunitas",
      identifiedProblem: "Potensi destinasi belum diimbangi konsentrasi kunjungan dan kesiapan lokal yang terverifikasi.",
      supportingIndicators: [
        `Potensi ekowisata ${development.potential}/100 (simulasi)`,
        `Tekanan relatif ${development.pressure}/100 (simulasi)`,
        `Kapasitas indikatif ${development.capacity} (simulasi)`,
      ],
      reasoning: "Potensi indikatif tinggi dengan tekanan relatif lebih rendah memberi alasan untuk menelaah diversifikasi. Infrastruktur, akses, dan kesiapan komunitas belum dinilai.",
      proposedIntervention: "Audit konektivitas dan kapasitas lokal; rancang pendampingan pemandu bersama STT dan pengelola.",
      expectedOutcome: "Rencana pengembangan bertahap dengan indikator kesiapan wilayah dan perlindungan lingkungan.",
      priority: "Menengah",
      confidence: "Rendah",
      limitations: "Indikator simulasi, bukan statistik wisata atau verifikasi lapangan.",
    },
    {
      id: "tourism-pressure",
      category: "Pengendalian",
      targetRegion: `${pressure.name}, ${pressure.district}`,
      title: "Validasi dan pemantauan tekanan destinasi",
      identifiedProblem: "Skor tekanan relatif tinggi pada dataset demonstrasi.",
      supportingIndicators: [
        `Tekanan relatif ${pressure.pressure}/100 (simulasi)`,
        `Arus kunjungan kategori ${pressure.arrivals.toLowerCase()} (simulasi)`,
        `Kapasitas indikatif ${pressure.capacity} (simulasi)`,
      ],
      reasoning: "Kombinasi skor tekanan dan kategori arus kunjungan menandai lokasi untuk verifikasi kepadatan, sampah, dan penggunaan air sebelum menentukan pembatasan.",
      proposedIntervention: "Bangun baseline lapangan dan rencana pemantauan lingkungan bersama pengelola destinasi.",
      expectedOutcome: "Tersedianya bukti terverifikasi untuk menentukan langkah pengendalian yang proporsional.",
      priority: "Tinggi",
      confidence: "Rendah",
      limitations: "Skor komposit tidak mengukur daya dukung ilmiah dan tidak cukup untuk membatasi aktivitas.",
    },
    {
      id: "conservation-priority",
      category: "Konservasi",
      targetRegion: `${conservation.name}, ${conservation.district}`,
      title: "Kajian konservasi destinasi dan keterlibatan warga",
      identifiedProblem: "Tekanan dan potensi destinasi sama-sama memerlukan telaah agar perlindungan dan aktivitas wisata seimbang.",
      supportingIndicators: [
        `Tekanan relatif ${conservation.pressure}/100 (simulasi)`,
        `Potensi ekowisata ${conservation.potential}/100 (simulasi)`,
        "Data program dan pendanaan belum terhubung ke sumber resmi",
      ],
      reasoning: "Sinyal tekanan dan potensi yang beririsan dapat menjadi dasar untuk memeriksa kebutuhan konservasi serta peran kelompok lokal.",
      proposedIntervention: "Petakan kebutuhan habitat dan rencana kegiatan konservasi bersama komunitas setempat.",
      expectedOutcome: "Usulan program dengan baseline, mitra pelaksana, dan indikator lingkungan yang dapat dievaluasi.",
      priority: "Menengah",
      confidence: "Rendah",
      limitations: "Tidak ada data pengukuran habitat atau catatan pendanaan resmi pada demo.",
    },
  ];
}
