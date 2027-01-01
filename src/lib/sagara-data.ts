import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart3,
  Bot,
  Building2,
  FileBarChart2,
  Globe2,
  HandHeart,
  Leaf,
  Map,
  Settings2,
  TicketCheck,
  Wallet,
} from "lucide-react";

export type ModuleKey =
  | "overview"
  | "spatial"
  | "equity"
  | "ai"
  | "environment"
  | "pwa"
  | "community"
  | "interventions"
  | "impact"
  | "reports"
  | "settings"
  | "tourism";

export type ModuleInfo = {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
};

export const moduleInfo: Record<ModuleKey, ModuleInfo> = {
  overview: {
    title: "Ikhtisar eksekutif",
    description: "Gambaran kondisi dan prioritas tata kelola pariwisata Bali.",
    icon: BarChart3,
    href: "/dashboard",
  },
  spatial: {
    title: "Intelijen spasial",
    description: "Jelajahi sebaran, tekanan, kapasitas, dan peluang destinasi.",
    icon: Map,
    href: "/dashboard/spatial",
  },
  equity: {
    title: "Pemerataan wilayah",
    description: "Bandingkan konsentrasi wisata dengan peluang antarwilayah.",
    icon: Globe2,
    href: "/dashboard/equity",
  },
  ai: {
    title: "Intelijen keputusan",
    description: "Tinjau rekomendasi berbasis indikator dan simulasi kebijakan.",
    icon: Bot,
    href: "/dashboard/ai",
  },
  environment: {
    title: "Daya dukung lingkungan",
    description: "Pantau tekanan lingkungan dan indikator destinasi.",
    icon: Leaf,
    href: "/dashboard/environment",
  },
  pwa: {
    title: "PWA & konservasi",
    description: "Hubungkan informasi pendanaan dengan kebutuhan konservasi.",
    icon: Wallet,
    href: "/dashboard/pwa",
  },
  community: {
    title: "Komunitas & STT",
    description: "Kelola pelaporan dan kolaborasi masyarakat setempat.",
    icon: HandHeart,
    href: "/dashboard/community",
  },
  interventions: {
    title: "Intervensi",
    description: "Pantau tindak lanjut, pelaksana, dan progres program.",
    icon: Activity,
    href: "/dashboard/interventions",
  },
  impact: {
    title: "Dampak & SDGs",
    description: "Pantau indikator kontribusi program secara terukur.",
    icon: Building2,
    href: "/dashboard/impact",
  },
  reports: {
    title: "Pusat laporan",
    description: "Buat ringkasan analitis untuk mendukung keputusan.",
    icon: FileBarChart2,
    href: "/dashboard/reports",
  },
  settings: {
    title: "Pengaturan",
    description: "Preferensi tampilan dan informasi sistem demonstrasi.",
    icon: Settings2,
    href: "/dashboard/settings",
  },
  tourism: {
    title: "Operasional pariwisata",
    description: "Kelola destinasi, tiket, transaksi, identitas, dan kalender kegiatan.",
    icon: TicketCheck,
    href: "/dashboard/tourism",
  },
};

export const navigationGroups: { label: string; items: ModuleKey[] }[] = [
  {
    label: "TATA KELOLA",
    items: ["overview", "spatial", "equity", "ai"],
  },
  {
    label: "PROGRAM",
    items: ["environment", "pwa", "community", "interventions", "impact"],
  },
  {
    label: "LAINNYA",
    items: ["reports", "settings"],
  },
];

export type Destination = {
  name: string;
  region: "Selatan" | "Tengah" | "Utara" | "Timur";
  district: string;
  category: "Pantai & bahari" | "Budaya & alam" | "Pegunungan & danau" | "Ekowisata";
  lat: number;
  lon: number;
  pressure: number;
  potential: number;
  tourismIndex: number;
  infrastructureReadiness: number;
  localEconomicOpportunity: number;
  communityReadiness: number;
  arrivals: string;
  capacity: "Rendah" | "Sedang" | "Tinggi";
};

export const destinations: Destination[] = [
  { name: "Kuta", region: "Selatan", district: "Badung", category: "Pantai & bahari", lat: -8.72, lon: 115.17, pressure: 86, potential: 42, tourismIndex: 92, infrastructureReadiness: 83, localEconomicOpportunity: 88, communityReadiness: 66, arrivals: "Tinggi", capacity: "Tinggi" },
  { name: "Seminyak", region: "Selatan", district: "Badung", category: "Pantai & bahari", lat: -8.69, lon: 115.16, pressure: 79, potential: 38, tourismIndex: 85, infrastructureReadiness: 78, localEconomicOpportunity: 84, communityReadiness: 62, arrivals: "Tinggi", capacity: "Tinggi" },
  { name: "Canggu", region: "Selatan", district: "Badung", category: "Pantai & bahari", lat: -8.65, lon: 115.14, pressure: 83, potential: 47, tourismIndex: 87, infrastructureReadiness: 67, localEconomicOpportunity: 85, communityReadiness: 58, arrivals: "Tinggi", capacity: "Tinggi" },
  { name: "Nusa Dua", region: "Selatan", district: "Badung", category: "Pantai & bahari", lat: -8.80, lon: 115.23, pressure: 62, potential: 56, tourismIndex: 72, infrastructureReadiness: 81, localEconomicOpportunity: 77, communityReadiness: 64, arrivals: "Tinggi", capacity: "Sedang" },
  { name: "Jimbaran", region: "Selatan", district: "Badung", category: "Pantai & bahari", lat: -8.79, lon: 115.17, pressure: 57, potential: 52, tourismIndex: 68, infrastructureReadiness: 73, localEconomicOpportunity: 74, communityReadiness: 61, arrivals: "Tinggi", capacity: "Sedang" },
  { name: "Ubud", region: "Tengah", district: "Gianyar", category: "Budaya & alam", lat: -8.51, lon: 115.26, pressure: 67, potential: 72, tourismIndex: 73, infrastructureReadiness: 63, localEconomicOpportunity: 78, communityReadiness: 72, arrivals: "Tinggi", capacity: "Sedang" },
  { name: "Bedugul", region: "Tengah", district: "Tabanan", category: "Pegunungan & danau", lat: -8.28, lon: 115.16, pressure: 34, potential: 69, tourismIndex: 52, infrastructureReadiness: 49, localEconomicOpportunity: 57, communityReadiness: 67, arrivals: "Sedang", capacity: "Sedang" },
  { name: "Lovina", region: "Utara", district: "Buleleng", category: "Pantai & bahari", lat: -8.16, lon: 115.03, pressure: 29, potential: 78, tourismIndex: 38, infrastructureReadiness: 49, localEconomicOpportunity: 59, communityReadiness: 70, arrivals: "Sedang", capacity: "Rendah" },
  { name: "Pemuteran", region: "Utara", district: "Buleleng", category: "Ekowisata", lat: -8.14, lon: 114.67, pressure: 24, potential: 84, tourismIndex: 30, infrastructureReadiness: 38, localEconomicOpportunity: 53, communityReadiness: 73, arrivals: "Rendah", capacity: "Rendah" },
  { name: "Munduk", region: "Utara", district: "Buleleng", category: "Ekowisata", lat: -8.27, lon: 115.08, pressure: 21, potential: 76, tourismIndex: 26, infrastructureReadiness: 35, localEconomicOpportunity: 48, communityReadiness: 69, arrivals: "Rendah", capacity: "Rendah" },
  { name: "Amed", region: "Timur", district: "Karangasem", category: "Pantai & bahari", lat: -8.35, lon: 115.67, pressure: 36, potential: 72, tourismIndex: 42, infrastructureReadiness: 48, localEconomicOpportunity: 59, communityReadiness: 68, arrivals: "Sedang", capacity: "Sedang" },
  { name: "Candidasa", region: "Timur", district: "Karangasem", category: "Pantai & bahari", lat: -8.51, lon: 115.57, pressure: 33, potential: 61, tourismIndex: 39, infrastructureReadiness: 50, localEconomicOpportunity: 54, communityReadiness: 65, arrivals: "Sedang", capacity: "Sedang" },
];

export const simulatedLabel = "MODE DEMONSTRASI DATA SIMULASI";
