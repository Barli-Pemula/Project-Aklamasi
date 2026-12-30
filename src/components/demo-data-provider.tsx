"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";
import type { GovernanceRecommendation } from "@/lib/recommendation-engine";

export type DemoIntervention = {
  id: string;
  title: string;
  place: string;
  category: string;
  lead: string;
  partner: string;
  progress: number;
  state: string;
  budget: string;
  problem: string;
  evidence: string[];
  outcome: string;
  sourceRecommendation?: string;
  sourceReportId?: string;
};

export type DemoReport = {
  id: string;
  place: string;
  category: string;
  summary: string;
  state: string;
  createdAt: string;
  documentationName?: string;
  interventionId?: string;
};

export type RecommendationReviewStatus =
  | "Menunggu tinjauan"
  | "Perlu revisi"
  | "Ditolak"
  | "Disetujui untuk perencanaan";

type DemoDataContextValue = {
  interventions: DemoIntervention[];
  reports: DemoReport[];
  recommendationReviews: Record<string, RecommendationReviewStatus>;
  storageIssue: string;
  reviewRecommendation: (
    recommendation: GovernanceRecommendation,
    status: Exclude<RecommendationReviewStatus, "Menunggu tinjauan">,
  ) => void;
  addDraftIntervention: () => void;
  updateIntervention: (id: string, updates: Partial<DemoIntervention>) => void;
  addReport: (report: Omit<DemoReport, "id" | "state" | "createdAt">) => void;
  advanceReport: (id: string) => void;
  resetDemoData: () => void;
};

const STORAGE_KEY = "sagara-demo-workflow-v1";
const STORAGE_UNAVAILABLE = "__sagara_storage_unavailable__";
const storageListeners = new Set<() => void>();

const initialInterventions: DemoIntervention[] = [
  {
    id: "coastal-monitoring",
    title: "Pemantauan kualitas pesisir",
    place: "Pemuteran, Buleleng",
    category: "Konservasi",
    lead: "Dinas Lingkungan",
    partner: "STT Pemuteran",
    progress: 58,
    state: "Berjalan",
    budget: "Rp 850 jt",
    problem: "Memerlukan pemantauan kualitas lingkungan pesisir.",
    evidence: ["Catatan program demonstrasi"],
    outcome: "Tersedianya dokumentasi pemantauan berkala.",
  },
  {
    id: "canggu-pressure",
    title: "Pemantauan tekanan koridor wisata",
    place: "Canggu, Badung",
    category: "Pengendalian",
    lead: "Dinas Pariwisata",
    partner: "STT Canggu",
    progress: 31,
    state: "Berjalan",
    budget: "Rp 1,2 M",
    problem: "Perlu baseline kepadatan dan kondisi lingkungan.",
    evidence: ["Indikator simulasi"],
    outcome: "Bukti lapangan untuk rencana pengelolaan.",
  },
  {
    id: "munduk-training",
    title: "Pelatihan pemandu lokal",
    place: "Munduk, Buleleng",
    category: "Pemberdayaan",
    lead: "Dinas Pariwisata",
    partner: "STT Munduk",
    progress: 74,
    state: "Berjalan",
    budget: "Rp 420 jt",
    problem: "Kapasitas pelaksana lokal perlu diperkuat.",
    evidence: ["Catatan program demonstrasi"],
    outcome: "Peningkatan kesiapan mitra lokal untuk pengelolaan.",
  },
  {
    id: "lovina-connectivity",
    title: "Audit konektivitas destinasi",
    place: "Lovina, Buleleng",
    category: "Infrastruktur",
    lead: "Belum ditugaskan",
    partner: "Belum ditugaskan",
    progress: 0,
    state: "Menunggu",
    budget: "Belum ditetapkan",
    problem: "Kesiapan akses destinasi memerlukan pemeriksaan.",
    evidence: ["Indikator simulasi"],
    outcome: "Daftar kebutuhan akses untuk ditinjau pemerintah.",
  },
];

const initialReports: DemoReport[] = [
  {
    id: "report-pemuteran",
    place: "Pantai Pemuteran",
    category: "Sampah",
    summary: "Temuan sampah plastik di area pesisir.",
    state: "Ditinjau",
    createdAt: "24 Des 2026",
  },
  {
    id: "report-munduk",
    place: "Jalur Munduk",
    category: "Lingkungan",
    summary: "Perlu pemeriksaan saluran air dekat jalur trekking.",
    state: "Dikirim",
    createdAt: "23 Des 2026",
  },
];

function isStoredWorkflow(value: unknown): value is {
  interventions: DemoIntervention[];
  reports: DemoReport[];
  recommendationReviews?: Record<string, RecommendationReviewStatus>;
} {
  if (!value || typeof value !== "object") return false;
  const record = value as {
    interventions?: unknown;
    reports?: unknown;
    recommendationReviews?: unknown;
  };
  if (!Array.isArray(record.interventions) || !Array.isArray(record.reports)) return false;
  const interventionsValid = record.interventions.every((item) =>
    item && typeof item === "object" &&
    ["id", "title", "place", "category", "lead", "partner", "state", "budget", "problem", "outcome"]
      .every((key) => typeof (item as Record<string, unknown>)[key] === "string") &&
    typeof (item as Record<string, unknown>).progress === "number" &&
    Number.isFinite((item as Record<string, unknown>).progress) &&
    ((item as Record<string, unknown>).progress as number) >= 0 &&
    ((item as Record<string, unknown>).progress as number) <= 100 &&
    Array.isArray((item as Record<string, unknown>).evidence) &&
    ((item as { evidence: unknown[] }).evidence).every((evidence) => typeof evidence === "string"),
  );
  const reportsValid = record.reports.every((item) =>
    item && typeof item === "object" &&
    ["id", "place", "category", "summary", "state", "createdAt"]
      .every((key) => typeof (item as Record<string, unknown>)[key] === "string") &&
    ((item as Record<string, unknown>).documentationName === undefined ||
      typeof (item as Record<string, unknown>).documentationName === "string") &&
    ((item as Record<string, unknown>).interventionId === undefined ||
      typeof (item as Record<string, unknown>).interventionId === "string"),
  );
  const reviewStatuses = [
    "Menunggu tinjauan",
    "Perlu revisi",
    "Ditolak",
    "Disetujui untuk perencanaan",
  ];
  const reviews = record.recommendationReviews;
  const reviewsValid =
    reviews === undefined ||
    (reviews !== null &&
      typeof reviews === "object" &&
      !Array.isArray(reviews) &&
      Object.values(reviews).every(
        (status) => typeof status === "string" && reviewStatuses.includes(status),
      ));
  return interventionsValid && reportsValid && reviewsValid;
}

const DemoDataContext = createContext<DemoDataContextValue | null>(null);

function subscribeToStorage(callback: () => void) {
  storageListeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    storageListeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getStorageSnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return STORAGE_UNAVAILABLE;
  }
}

function getServerSnapshot() {
  return "";
}

function notifyStorageListeners() {
  storageListeners.forEach((listener) => listener());
}

function saveWorkflow(
  workflow: {
    interventions: DemoIntervention[];
    reports: DemoReport[];
    recommendationReviews: Record<string, RecommendationReviewStatus>;
  },
  setStorageIssue: Dispatch<SetStateAction<string>>,
) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workflow));
    setStorageIssue("");
    notifyStorageListeners();
  } catch {
    setStorageIssue("Perubahan sesi ini tidak dapat disimpan ke penyimpanan browser.");
  }
}

export function DemoDataProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribeToStorage, getStorageSnapshot, getServerSnapshot);
  const [storageIssueState, setStorageIssueState] = useState("");
  const parsedWorkflow = useMemo(() => {
    if (snapshot === STORAGE_UNAVAILABLE) {
      return {
        interventions: initialInterventions,
        reports: initialReports,
        recommendationReviews: {},
        issue: "Penyimpanan browser tidak dapat diakses untuk memuat alur demonstrasi.",
      };
    }
    if (!snapshot) {
      return {
        interventions: initialInterventions,
        reports: initialReports,
        recommendationReviews: {},
        issue: "",
      };
    }
    try {
      const parsed: unknown = JSON.parse(snapshot);
      if (!isStoredWorkflow(parsed)) throw new Error("format");
      return {
        interventions: parsed.interventions,
        reports: parsed.reports,
        recommendationReviews: parsed.recommendationReviews ?? {},
        issue: "",
      };
    } catch {
      return {
        interventions: initialInterventions,
        reports: initialReports,
        recommendationReviews: {},
        issue: "Data demonstrasi tersimpan tidak dapat dibaca. Gunakan pengaturan untuk memulai ulang.",
      };
    }
  }, [snapshot]);
  const interventions = parsedWorkflow.interventions;
  const reports = parsedWorkflow.reports;
  const recommendationReviews = parsedWorkflow.recommendationReviews;
  const storageIssue = storageIssueState || parsedWorkflow.issue;

  const reviewRecommendation = useCallback((
    recommendation: GovernanceRecommendation,
    status: Exclude<RecommendationReviewStatus, "Menunggu tinjauan">,
  ) => {
    const existingIntervention = interventions.some(
      (item) => item.sourceRecommendation === recommendation.id,
    );
    if (existingIntervention && status !== "Disetujui untuk perencanaan") return;

    const intervention: DemoIntervention = {
      id: `ai-${recommendation.id}`,
      title: recommendation.proposedIntervention,
      place: recommendation.targetRegion,
      category: recommendation.category,
      lead: "Dinas Pariwisata",
      partner: "STT setempat",
      progress: 0,
      state: "Disetujui untuk perencanaan",
      budget: "Belum ditetapkan",
      problem: recommendation.identifiedProblem,
      evidence: recommendation.supportingIndicators,
      outcome: recommendation.expectedOutcome,
      sourceRecommendation: recommendation.id,
    };
    saveWorkflow({
      interventions: existingIntervention || status !== "Disetujui untuk perencanaan"
        ? interventions
        : [intervention, ...interventions],
      reports,
      recommendationReviews: { ...recommendationReviews, [recommendation.id]: status },
    }, setStorageIssueState);
  }, [interventions, reports, recommendationReviews]);

  const addDraftIntervention = useCallback(() => {
    const intervention: DemoIntervention = {
      id: `draft-${Date.now()}`,
      title: "Intervensi baru — draf",
      place: "Lokasi belum ditentukan",
      category: "Konservasi",
      lead: "Belum ditugaskan",
      partner: "Belum ditugaskan",
      progress: 0,
      state: "Menunggu",
      budget: "Belum ditetapkan",
      problem: "Identifikasi masalah sebelum rancangan disetujui.",
      evidence: [],
      outcome: "Belum ditentukan",
    };
    saveWorkflow({
      interventions: [intervention, ...interventions],
      reports,
      recommendationReviews,
    }, setStorageIssueState);
  }, [interventions, reports, recommendationReviews]);

  const updateIntervention = useCallback((id: string, updates: Partial<DemoIntervention>) => {
    saveWorkflow({
      interventions: interventions.map((item) => item.id === id ? { ...item, ...updates } : item),
      reports,
      recommendationReviews,
    }, setStorageIssueState);
  }, [interventions, reports, recommendationReviews]);

  const addReport = useCallback((report: Omit<DemoReport, "id" | "state" | "createdAt">) => {
    const newReport: DemoReport = {
      ...report,
      id: `report-${Date.now()}`,
      state: "Dikirim",
      createdAt: new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date()),
    };
    saveWorkflow({
      interventions,
      reports: [newReport, ...reports],
      recommendationReviews,
    }, setStorageIssueState);
  }, [interventions, reports, recommendationReviews]);

  const advanceReport = useCallback((id: string) => {
    const workflow = ["Dikirim", "Ditinjau", "Disetujui", "Dalam proses", "Selesai"];
    const report = reports.find((item) => item.id === id);
    if (!report) return;
    const currentIndex = workflow.indexOf(report.state);
    if (currentIndex < 0 || currentIndex >= workflow.length - 1) return;
    const nextState = workflow[currentIndex + 1];
    let interventionId = report.interventionId;
    let nextInterventions = interventions;

    if (nextState === "Disetujui" && !interventionId) {
      const existing = interventions.find((item) => item.sourceReportId === report.id);
      if (existing) {
        interventionId = existing.id;
      } else {
        const intervention: DemoIntervention = {
          id: `community-${report.id}`,
          title: `Tindak lanjut laporan: ${report.category}`,
          place: report.place,
          category: report.category,
          lead: ["Sampah", "Kualitas air", "Lingkungan"].includes(report.category)
            ? "Dinas Lingkungan"
            : "Dinas Pariwisata",
          partner: "Mitra komunitas pelapor",
          progress: 0,
          state: "Disetujui untuk perencanaan",
          budget: "Belum ditetapkan",
          problem: report.summary,
          evidence: [`Laporan komunitas demo · ${report.createdAt}`],
          outcome: "Tindak lanjut lapangan yang dapat dipantau bersama komunitas.",
          sourceReportId: report.id,
        };
        interventionId = intervention.id;
        nextInterventions = [intervention, ...interventions];
      }
    }

    if (interventionId && (nextState === "Dalam proses" || nextState === "Selesai")) {
      nextInterventions = nextInterventions.map((item) => item.id === interventionId
        ? {
            ...item,
            state: nextState === "Selesai" ? "Selesai" : "Berjalan",
            progress: nextState === "Selesai" ? 100 : Math.max(item.progress, 10),
          }
        : item);
    }

    const updatedReports = reports.map((item) => item.id === id
      ? { ...item, state: nextState, ...(interventionId ? { interventionId } : {}) }
      : item);
    saveWorkflow({
      interventions: nextInterventions,
      reports: updatedReports,
      recommendationReviews,
    }, setStorageIssueState);
  }, [interventions, reports, recommendationReviews]);

  const resetDemoData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setStorageIssueState("");
      notifyStorageListeners();
    } catch {
      setStorageIssueState("Data demo tidak dapat dihapus. Periksa izin penyimpanan browser.");
    }
  }, []);

  const value = useMemo(() => ({
    interventions,
    reports,
    recommendationReviews,
    storageIssue,
    reviewRecommendation,
    addDraftIntervention,
    updateIntervention,
    addReport,
    advanceReport,
    resetDemoData,
  }), [
    interventions,
    reports,
    recommendationReviews,
    storageIssue,
    reviewRecommendation,
    addDraftIntervention,
    updateIntervention,
    addReport,
    advanceReport,
    resetDemoData,
  ]);

  return (
    <DemoDataContext.Provider value={value}>
      {storageIssue && (
        <div className="storage-issue" role="alert">
          <span>{storageIssue}</span>
          <button onClick={resetDemoData}>Muat ulang data demo</button>
        </div>
      )}
      {children}
    </DemoDataContext.Provider>
  );
}

export function useDemoData() {
  const context = useContext(DemoDataContext);
  if (!context) throw new Error("useDemoData harus digunakan di dalam DemoDataProvider.");
  return context;
}
