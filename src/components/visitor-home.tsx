"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Compass, Gift, MapPin, Search, TicketCheck, Wallet } from "lucide-react";
import { visitorDestinations } from "@/lib/destination-store";
import { DestinationCard, type CatalogDestination } from "@/components/destination-card";

type EventCard = {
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
};

type Promotion = {
  code: string;
  title: string;
  discount_type: string;
  discount_value: number;
  ends_at: string | null;
};

const initialDestinations: CatalogDestination[] = visitorDestinations.map((item) => ({
  ...item,
  rating: null,
  ratingCount: 0,
  wisnusPrice: item.ticketPrice,
  wismanPrice: item.ticketPrice,
}));

const categories = ["Semua", "Pantai & bahari", "Budaya & alam", "Pegunungan & danau", "Ekowisata"];

export function VisitorHome() {
  const router = useRouter();
  const [destinations, setDestinations] = useState(initialDestinations);
  const [events, setEvents] = useState<EventCard[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [destinationQuery, setDestinationQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [visitDate, setVisitDate] = useState("");
  const [rewardBalance, setRewardBalance] = useState<number | null>(null);
  const [catalogReady, setCatalogReady] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/tourism/catalog", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Katalog wisata belum dapat dimuat.");
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.destinations) && data.destinations.length) setDestinations(data.destinations);
        setEvents(Array.isArray(data.events) ? data.events : []);
        setPromotions(Array.isArray(data.promotions) ? data.promotions : []);
        setCatalogReady(true);
      })
      .catch(() => {
        if (active) setCatalogReady(true);
      });
    fetch("/api/visitor/rewards", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (active && data) setRewardBalance(Number(data.balance)); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const matched = useMemo(() => destinations.filter((item) =>
    `${item.name} ${item.district} ${item.category}`.toLowerCase().includes(destinationQuery.toLowerCase())
    && (category === "Semua" || item.category === category),
  ), [category, destinationQuery, destinations]);
  const recommended = [...destinations].sort((a, b) => b.potential - a.potential).slice(0, 3);
  const popular = [...destinations].sort((a, b) => b.tourismIndex - a.tourismIndex).slice(0, 4);

  function explore() {
    const params = new URLSearchParams();
    if (destinationQuery) params.set("q", destinationQuery);
    if (visitDate) params.set("date", visitDate);
    if (category !== "Semua") params.set("category", category);
    router.push(`/visitor/explore${params.size ? `?${params}` : ""}`);
  }

  return (
    <div className="travel-home">
      <section className="travel-hero">
        <Image src="/jatiluwih-welcome.jpg" alt="Sawah berteras Jatiluwih, Bali" fill priority sizes="100vw" />
        <div className="travel-hero-shade" />
        <div className="travel-hero-copy">
          <span className="travel-hero-kicker"><Compass size={15} /> Perjalanan yang dekat dengan Bali</span>
          <h1>Temukan sisi Bali yang ingin kamu jelajahi.</h1>
          <p>Pilih tempat, rencanakan tanggal, dan pesan tiket wisata dalam satu perjalanan.</p>
        </div>
        <form className="travel-search" onSubmit={(event) => { event.preventDefault(); explore(); }}>
          <label className="travel-search-destination">
            <span><MapPin size={16} /> Destinasi</span>
            <input list="visitor-destinations" value={destinationQuery} onChange={(event) => setDestinationQuery(event.target.value)} placeholder="Ke mana kamu ingin pergi?" />
            <datalist id="visitor-destinations">{destinations.map((item) => <option key={item.id} value={item.name} />)}</datalist>
          </label>
          <label>
            <span><CalendarDays size={16} /> Tanggal kunjungan</span>
            <input type="date" value={visitDate} onChange={(event) => setVisitDate(event.target.value)} />
          </label>
          <label>
            <span><Compass size={16} /> Kategori</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <button className="button button-dark" type="submit"><Search size={17} /> Cari wisata</button>
        </form>
      </section>

      <section className="travel-quick-links" aria-label="Informasi perjalanan">
        <Link href="/visitor/events#my-tickets"><TicketCheck size={20} /><span><strong>Pemesanan saya</strong><small>Lihat tiket dan status pembayaran</small></span><ArrowRight size={16} /></Link>
        <Link className="travel-reward-quick" href="/visitor/profile"><span className="travel-reward-icon"><Wallet size={20} /></span><span><strong>{rewardBalance === null ? "Poin saya" : `${rewardBalance.toLocaleString("id-ID")} poin`}</strong><small>{rewardBalance === null ? "Lihat program reward" : "Gunakan poin saat memesan tiket"}</small></span><Gift size={17} /></Link>
      </section>

      {destinationQuery && (
        <section className="travel-section">
          <div className="travel-section-heading"><div><span className="travel-eyebrow">HASIL PENCARIAN</span><h2>Wisata yang cocok</h2></div><Link href="/visitor/explore">Buka eksplorasi <ArrowRight size={15} /></Link></div>
          {matched.length
            ? <div className="travel-card-grid">{matched.slice(0, 3).map((item) => <DestinationCard key={item.id} destination={item} />)}</div>
            : <p className="travel-empty">Belum ada destinasi yang cocok. Coba nama atau wilayah lain.</p>}
        </section>
      )}

      <section className="travel-section">
        <div className="travel-section-heading"><div><span className="travel-eyebrow">PILIHAN SAGARA</span><h2>Rekomendasi untuk perjalananmu</h2></div><Link href="/visitor/explore">Lihat semua <ArrowRight size={15} /></Link></div>
        <div className="travel-card-grid">{recommended.map((item) => <DestinationCard key={item.id} destination={item} promo={promotions[0]?.code ? `Promo ${promotions[0].code}` : undefined} />)}</div>
      </section>

      <section className="travel-section">
        <div className="travel-section-heading"><div><span className="travel-eyebrow">JELAJAHI BALI</span><h2>Destinasi populer</h2></div><Link href="/visitor/explore">Jelajahi semua <ArrowRight size={15} /></Link></div>
        <div className="travel-popular-row">{popular.map((item) => <Link className="travel-popular-item" href={`/visitor/explore/${item.id}`} key={item.id}><span><MapPin size={14} /></span><strong>{item.name}</strong><small>{item.district}</small></Link>)}</div>
      </section>

      <section className="travel-section travel-event-section">
        <div className="travel-section-heading"><div><span className="travel-eyebrow">KALENDER WISATA</span><h2>Acara dan festival mendatang</h2></div><CalendarDays size={22} /></div>
        {events.length ? (
          <div className="travel-event-grid">
            {events.slice(0, 3).map((event) => {
              const destination = destinations.find((item) => item.id === event.destination_id);
              const available = event.ticket_capacity === null ? null : Math.max(0, event.ticket_capacity - event.tickets_sold - event.tickets_reserved);
              return (
                <article className="travel-event-card" key={event.id}>
                  <span>{event.event_type}</span><h3>{event.title}</h3>
                  <p><MapPin size={14} /> {destination?.name ?? "Bali"}</p>
                  <small>{new Date(event.starts_at).toLocaleDateString("id-ID", { dateStyle: "long" })}{available !== null ? ` · ${available} tiket tersedia` : " · Jadwal tersedia"}</small>
                  <Link href={`/visitor/booking?destination=${encodeURIComponent(event.destination_id)}&event=${encodeURIComponent(event.id)}`}>Lihat tiket <ArrowRight size={14} /></Link>
                </article>
              );
            })}
          </div>
        ) : <p className="travel-empty">{catalogReady ? "Belum ada acara atau festival yang dijadwalkan." : "Memuat kalender wisata..."}</p>}
      </section>

      <section className="travel-section travel-promo-section">
        <div className="travel-section-heading"><div><span className="travel-eyebrow">PENAWARAN</span><h2>Promo tiket</h2></div><Gift size={22} /></div>
        {promotions.length ? (
          <div className="travel-promo-grid">
            {promotions.slice(0, 3).map((promotion) => (
              <article className="travel-promo-card" key={promotion.code}>
                <Gift size={20} /><div><strong>{promotion.title}</strong><small>{promotion.discount_type === "percentage" ? `Diskon ${promotion.discount_value}%` : `Potongan Rp ${Number(promotion.discount_value).toLocaleString("id-ID")}`}</small></div>
                <code>{promotion.code}</code>
              </article>
            ))}
          </div>
        ) : <p className="travel-empty">{catalogReady ? "Belum ada promo aktif. Cek kembali sebelum memesan." : "Memuat promo..."}</p>}
      </section>
    </div>
  );
}
