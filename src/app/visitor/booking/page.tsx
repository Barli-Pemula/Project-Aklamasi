import { Suspense } from "react";
import { BookingPage } from "@/components/booking-page";

async function BookingContent({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string; event?: string }>;
}) {
  const params = await searchParams;
  return <BookingPage destinationId={params.destination ?? ""} eventId={params.event ?? ""} />;
}

export default function VisitorBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string; event?: string }>;
}) {
  return (
    <Suspense fallback={<main className="booking-page"><p>Memuat formulir pemesanan…</p></main>}>
      <BookingContent searchParams={searchParams} />
    </Suspense>
  );
}
