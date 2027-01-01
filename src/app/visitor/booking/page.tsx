import { Suspense } from "react";
import { BookingPage } from "@/components/booking-page";

async function BookingContent({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string; event?: string; date?: string }>;
}) {
  const params = await searchParams;
  return <BookingPage destinationId={params.destination ?? ""} eventId={params.event ?? ""} initialVisitDate={params.date ?? ""} />;
}

export default function VisitorBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string; event?: string; date?: string }>;
}) {
  return (
    <Suspense fallback={<main className="booking-page"><p>Memuat formulir pemesanan…</p></main>}>
      <BookingContent searchParams={searchParams} />
    </Suspense>
  );
}
