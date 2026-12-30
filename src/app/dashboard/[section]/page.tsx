import { notFound } from "next/navigation";
import { DashboardContent } from "@/components/dashboard-content";
import type { ModuleKey } from "@/lib/sagara-data";

const sections: ModuleKey[] = [
  "spatial",
  "equity",
  "ai",
  "environment",
  "pwa",
  "community",
  "interventions",
  "impact",
  "reports",
  "settings",
];

export function generateStaticParams() {
  return sections.map((section) => ({ section }));
}

export default async function DashboardSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!sections.includes(section as ModuleKey)) notFound();
  return <DashboardContent module={section as ModuleKey} />;
}
