import { Suspense } from "react";
import { ExplorePageClient } from "@/components/explore-page";

async function ExploreContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; date?: string }>;
}) {
  const initial = await searchParams;
  return <ExplorePageClient initialQuery={initial.q ?? ""} initialCategory={initial.category ?? "Semua"} initialDate={initial.date ?? ""} />;
}

export default function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; date?: string }>;
}) {
  return (
    <Suspense fallback={<div className="explore-page"><p>Memuat destinasi…</p></div>}>
      <ExploreContent searchParams={searchParams} />
    </Suspense>
  );
}
