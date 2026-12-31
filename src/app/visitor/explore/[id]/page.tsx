import Link from "next/link";
import Image from "next/image";
import { CalendarDays, MapPin, Star, TicketCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { visitorDestinations } from "@/lib/destination-store";

export const instant = false;

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const destination = visitorDestinations.find((item) => item.id === id);
  if (!destination) notFound();

  return (
    <div>
      <section className="destination-detail-hero" aria-label={`Foto utama ${destination.name}`}>
        <Image src={destination.photo} alt={destination.photoAlt} fill sizes="100vw" />
        <div className="destination-detail-shade" />
        <div style={{ position: "absolute", left: 24, bottom: 24, maxWidth: 620, padding: 18, borderRadius: 12, background: "rgba(255,255,255,.92)" }}>
          <span className="destination-category">{destination.category}</span>
          <h1 style={{ margin: "6px 0" }}>{destination.name}</h1>
          <p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}><MapPin size={15} /> {destination.district}, Bali</p>
        </div>
        {destination.photoCreditUrl
          ? <a className="destination-photo-credit destination-detail-credit" href={destination.photoCreditUrl} target="_blank" rel="license noreferrer">{destination.photoCredit}</a>
          : <span className="destination-photo-credit destination-detail-credit">{destination.photoCredit}</span>}
      </section>
      <section className="visitor-section">
        <div className="destination-meta"><span><MapPin size={14} /> Lokasi: {destination.district}</span><span><Star size={14} /> Rating belum tersedia</span></div>
        <h2>Tentang destinasi</h2>
        <p>{destination.description}</p>
        <h2>Fasilitas</h2>
        <div className="facility-list">{destination.facilities.map((facility) => <span key={facility}>{facility}</span>)}</div>
        <h2 style={{ marginTop: 24 }}>Informasi kunjungan</h2>
        <div className="checkout-summary">
          <div><span><CalendarDays size={14} /> Jam operasional</span><strong>{destination.schedule}</strong></div>
          <div><span>Harga tiket</span><strong>Rp {destination.ticketPrice.toLocaleString("id-ID")}</strong></div>
        </div>
      </section>
      <div className="destination-detail-sticky">
        <div><small>Mulai dari</small><strong>Rp {destination.ticketPrice.toLocaleString("id-ID")}</strong></div>
        <Link className="button button-dark" href={`/visitor/explore?destination=${destination.id}`}><TicketCheck size={16} /> Pesan tiket</Link>
      </div>
    </div>
  );
}
