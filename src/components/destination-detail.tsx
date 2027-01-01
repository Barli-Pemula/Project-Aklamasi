"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, Clock3, MapPin, ShieldCheck, Star, TicketCheck } from "lucide-react";
import { visitorDestinations } from "@/lib/destination-store";
import type { CatalogDestination } from "@/components/destination-card";

type DestinationEvent = {
  id: string;
  destination_id: string;
  title: string;
  description: string;
  event_type: string;
  starts_at: string;
  ends_at: string;
  ticket_capacity: number | null;
  tickets_sold: number;
  tickets_reserved: number;
  wisnusPrice: number;
  wismanPrice: number;
};

type DetailCatalog = {
  destinations: (CatalogDestination & { galleryPhotos?: string[] })[];
  events: DestinationEvent[];
};

const initialDestinations: CatalogDestination[] = visitorDestinations.map((item) => ({
  ...item,
  rating: null,
  ratingCount: 0,
  wisnusPrice: item.ticketPrice,
  wismanPrice: item.ticketPrice,
}));

const visitorRules = [
  "Ikuti petunjuk petugas dan rambu di area destinasi.",
  "Jaga kebersihan serta hormati adat dan ruang sakral setempat.",
  "Tunjukkan e-ticket dan identitas yang sesuai saat verifikasi masuk.",
];

export function DestinationDetail({ destinationId }: { destinationId: string }) {
  const [destinations, setDestinations] = useState<(CatalogDestination & { galleryPhotos?: string[] })[]>(initialDestinations);
  const [events, setEvents] = useState<DestinationEvent[]>([]);
  const [catalogReady, setCatalogReady] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/tourism/catalog", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Katalog wisata belum dapat dimuat.");
        return response.json() as Promise<DetailCatalog>;
      })
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.destinations) && data.destinations.length) setDestinations(data.destinations);
        setEvents(Array.isArray(data.events) ? data.events : []);
        setCatalogReady(true);
      })
      .catch(() => { if (active) setCatalogReady(true); });
    return () => { active = false; };
  }, []);

  const destination = destinations.find((item) => item.id === destinationId);
  const destinationEvents = useMemo(() => events
    .filter((event) => event.destination_id === destinationId)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at)), [destinationId, events]);
  const gallery = useMemo(() => {
    if (!destination) return [];
    const photos = destination.galleryPhotos?.length ? destination.galleryPhotos : [destination.photo];
    return photos.slice(0, 10).map((src, index) => ({
      src,
      alt: index === 0 ? destination.photoAlt : `Foto ${destination.name}, tampilan ${index + 1}`,
    }));
  }, [destination]);

  if (!destination) {
    return (
      <div className="destination-not-found">
        <span className="travel-eyebrow">DESTINASI</span>
        <h1>{catalogReady ? "Destinasi tidak ditemukan" : "Memuat informasi destinasi…"}</h1>
        <p>{catalogReady ? "Destinasi ini tidak tersedia atau sudah tidak aktif." : "Sebentar, kami sedang mengambil informasi terbaru."}</p>
        <Link className="button button-dark" href="/visitor/explore">Kembali ke eksplorasi</Link>
      </div>
    );
  }

  const mapQuery = encodeURIComponent(`${destination.name}, ${destination.district}, Bali`);
  return (
    <div className="destination-detail-page">
      <div className="destination-gallery">
        <div className="destination-gallery-main">
          <Image src={selectedPhoto || destination.photo} alt={gallery.find((photo) => photo.src === selectedPhoto)?.alt ?? destination.photoAlt} fill priority sizes="(max-width: 800px) 100vw, 70vw" />
          <div className="destination-gallery-shade" />
          <div className="destination-gallery-title"><span>{destination.category}</span><h1>{destination.name}</h1><p><MapPin size={16} /> {destination.district}, Bali</p></div>
          {destination.photoCreditUrl
            ? <a className="destination-photo-credit destination-detail-credit" href={destination.photoCreditUrl} target="_blank" rel="license noreferrer">{destination.photoCredit}</a>
            : <span className="destination-photo-credit destination-detail-credit">{destination.photoCredit}</span>}
        </div>
        {gallery.length > 1 && <div className="destination-gallery-thumbnails" aria-label="Galeri foto destinasi">
          {gallery.map((photo) => (
            <button key={photo.src} className={selectedPhoto === photo.src ? "is-active" : ""} type="button" onClick={() => setSelectedPhoto(photo.src)} aria-label={`Tampilkan ${photo.alt}`}>
              <Image src={photo.src} alt="" fill sizes="(max-width: 800px) 28vw, 12vw" />
            </button>
          ))}
        </div>}
      </div>

      <div className="destination-detail-content">
        <main className="destination-detail-main">
          <div className="destination-detail-meta">
            <span><MapPin size={15} /> {destination.district}, Bali</span>
            <span><Star size={15} fill={destination.rating ? "currentColor" : "none"} /> {destination.rating ? `${destination.rating.toFixed(1)} (${destination.ratingCount} ulasan)` : "Belum ada rating"}</span>
          </div>
          <section className="destination-info-section">
            <span className="travel-eyebrow">TENTANG DESTINASI</span>
            <h2>Temukan pengalaman di {destination.name}</h2>
            <p>{destination.description}</p>
          </section>
          <section className="destination-info-section">
            <span className="travel-eyebrow">FASILITAS</span>
            <h2>Yang tersedia di lokasi</h2>
            <div className="destination-facility-list">
              {destination.facilities.map((facility) => <span key={facility}><Check size={14} /> {facility}</span>)}
            </div>
          </section>
          <section className="destination-info-section">
            <span className="travel-eyebrow">ATURAN KUNJUNGAN</span>
            <h2>Persiapkan kunjunganmu</h2>
            <ul className="destination-rules">{visitorRules.map((rule) => <li key={rule}><ShieldCheck size={16} />{rule}</li>)}</ul>
          </section>
          <section className="destination-info-section">
            <div className="destination-section-title"><div><span className="travel-eyebrow">KALENDER WISATA</span><h2>Jadwal acara mendatang</h2></div><CalendarDays size={22} /></div>
            {destinationEvents.length ? (
              <div className="destination-event-list">
                {destinationEvents.map((event) => {
                  const remaining = event.ticket_capacity === null ? null : Math.max(0, event.ticket_capacity - event.tickets_sold - event.tickets_reserved);
                  return (
                    <article className="destination-event-item" key={event.id}>
                      <span className="destination-event-date">{new Date(event.starts_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short" })}</span>
                      <div><strong>{event.title}</strong><small>{event.event_type} · {remaining === null ? "Jadwal tersedia" : `${remaining} tiket tersisa`}</small></div>
                      <Link href={`/visitor/booking?destination=${encodeURIComponent(destination.id)}&event=${encodeURIComponent(event.id)}`}>Pilih tiket <TicketCheck size={14} /></Link>
                    </article>
                  );
                })}
              </div>
            ) : <p className="destination-muted">{catalogReady ? "Belum ada acara mendatang di destinasi ini." : "Memuat kalender acara…"}</p>}
          </section>
          <section className="destination-info-section destination-location-section">
            <span className="travel-eyebrow">LOKASI</span>
            <h2>{destination.name}, {destination.district}</h2>
            <p><MapPin size={15} /> Bali, Indonesia</p>
            <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer">Buka petunjuk lokasi <MapPin size={15} /></a>
          </section>
        </main>

        <aside className="destination-booking-card">
          <span className="travel-eyebrow">INFORMASI KUNJUNGAN</span>
          <div className="destination-opening-hours"><Clock3 size={17} /><div><small>Jam operasional</small><strong>{destination.schedule}</strong></div></div>
          <div className="destination-ticket-prices">
            <div><span>WISNUS</span><strong>Rp {destination.wisnusPrice.toLocaleString("id-ID")}</strong></div>
            <div><span>WISMAN</span><strong>Rp {destination.wismanPrice.toLocaleString("id-ID")}</strong></div>
          </div>
          <small className="destination-price-note">Harga per orang. Harga final mengikuti tanggal kunjungan dan tiket yang dipilih.</small>
          <Link className="button button-dark destination-book-button" href={`/visitor/booking?destination=${encodeURIComponent(destination.id)}`}><TicketCheck size={16} /> Pesan tiket</Link>
        </aside>
      </div>
    </div>
  );
}
