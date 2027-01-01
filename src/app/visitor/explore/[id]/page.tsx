import { Suspense } from "react";
import { DestinationDetail } from "@/components/destination-detail";

async function DestinationContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DestinationDetail destinationId={id} />;
}

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="destination-not-found"><p>Memuat informasi destinasi…</p></div>}>
      <DestinationContent params={params} />
    </Suspense>
  );
}
