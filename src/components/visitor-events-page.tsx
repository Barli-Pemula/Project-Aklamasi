"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clock3, Gift, MapPin, TicketCheck } from "lucide-react";
import { VisitorTransactions } from "@/components/visitor-transactions";
import type { CatalogDestination } from "@/components/destination-card";
import { visitorDestinations } from "@/lib/destination-store";

type BaliEvent = {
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

type ActivePromotion = {
  code: string;
  title: string;
  discount_type: "fixed" | "percentage";
  discount_value: number;
  minimum_purchase: number;
  ends_at: string | null;
};

type EventsCatalog = {
  destinations: CatalogDestination[];
  events: BaliEvent[];
  promotions: ActivePromotion[];
};

const weekdays = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const fallbackDestinations: CatalogDestination[] = visitorDestinations.map((destination) => ({
  ...destination,
  rating: null,
  ratingCount: 0,
  wisnusPrice: destination.ticketPrice,
  wismanPrice: destination.ticketPrice,
}));

function baliToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date());
}

function monthStart(date: string) {
  const [year, month] = date.split("-").map(Number);
  return new Date(year, month - 1, 1);
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function monthDays(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - ((first.getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

function baliDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date(value));
}

function readableDate(value: string, options: Intl.DateTimeFormatOptions = { dateStyle: "long" }) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", { ...options, timeZone: "Asia/Makassar" })
    .format(new Date(Date.UTC(year, month - 1, day, 4)));
}

function rupiah(amount: number) {
  return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
}

async function fetchCatalog(date: string): Promise<EventsCatalog> {
  const response = await fetch(`/api/tourism/catalog?date=${encodeURIComponent(date)}`, { cache: "no-store" });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Agenda event dan promo belum dapat dimuat.");
  return {
    destinations: Array.isArray(data.destinations) && data.destinations.length ? data.destinations : fallbackDestinations,
    events: Array.isArray(data.events) ? data.events : [],
    promotions: Array.isArray(data.promotions) ? data.promotions : [],
  };
}

export function VisitorEventsPage() {
  const [catalog, setCatalog] = useState<EventsCatalog>({
    destinations: fallbackDestinations,
    events: [],
    promotions: [],
  });
  const [selectedDate, setSelectedDate] = useState("");
  const [calendarMonth, setCalendarMonth] = useState<Date | null>(null);
  const [travelerType, setTravelerType] = useState<"wisnus" | "wisman">("wisnus");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestSequence = useRef(0);

  useEffect(() => {
    let active = true;
    const today = baliToday();
    const requestId = ++requestSequence.current;
    fetchCatalog(today)
      .then((data) => {
        if (!active || requestId !== requestSequence.current) return;
        setCatalog(data);
        setSelectedDate(today);
        setCalendarMonth(monthStart(today));
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Agenda event dan promo belum dapat dimuat.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => {
      active = false;
      requestSequence.current += 1;
    };
  }, []);

  const selectDate = (date: string) => {
    setSelectedDate(date);
    setCalendarMonth(monthStart(date));
    setLoading(true);
    setError("");
    const requestId = ++requestSequence.current;
    fetchCatalog(date)
      .then((data) => {
        if (requestId === requestSequence.current) setCatalog(data);
      })
      .catch((reason: unknown) => {
        if (requestId === requestSequence.current) {
          setError(reason instanceof Error ? reason.message : "Harga untuk tanggal ini belum dapat dimuat.");
        }
      })
      .finally(() => { if (requestId === requestSequence.current) setLoading(false); });
  };

  const eventsOnDate = selectedDate
    ? catalog.events.filter((event) => baliDate(event.starts_at) <= selectedDate && baliDate(event.ends_at) >= selectedDate)
      .sort((left, right) => left.starts_at.localeCompare(right.starts_at))
    : [];
  const days = calendarMonth ? monthDays(calendarMonth) : [];

  return (
    <div className="visitor-events-page">
      <header className="visitor-events-heading">
        <div>
          <span className="travel-eyebrow">AGENDA, TIKET & PENAWARAN</span>
          <h1>Kalender Event</h1>
          <p>Jelajahi acara di Bali, cek harga tiket destinasi, dan temukan tiketmu dalam satu tempat.</p>
        </div>
        <Link href="#my-tickets"><TicketCheck size={16} /> Tiket & transaksi saya</Link>
      </header>

      <div className="visitor-events-layout">
        <section className="visitor-calendar-panel" aria-label="Kalender event Bali">
          <div className="visitor-calendar-heading">
            <button type="button" aria-label="Bulan sebelumnya" disabled={!calendarMonth} onClick={() => setCalendarMonth((current) => current && new Date(current.getFullYear(), current.getMonth() - 1, 1))}><ChevronLeft size={18} /></button>
            <h2>{calendarMonth?.toLocaleDateString("id-ID", { month: "long", year: "numeric" }) ?? "Memuat kalender"}</h2>
            <button type="button" aria-label="Bulan selanjutnya" disabled={!calendarMonth} onClick={() => setCalendarMonth((current) => current && new Date(current.getFullYear(), current.getMonth() + 1, 1))}><ChevronRight size={18} /></button>
          </div>
          <div className="visitor-calendar-grid visitor-calendar-weekdays">{weekdays.map((day) => <span key={day}>{day}</span>)}</div>
          <div className="visitor-calendar-grid visitor-calendar-days">
            {days.map((day) => {
              const key = dateKey(day);
              const hasEvent = catalog.events.some((event) => baliDate(event.starts_at) <= key && baliDate(event.ends_at) >= key);
              const isOutside = day.getMonth() !== calendarMonth?.getMonth();
              return (
                <button
                  type="button"
                  key={key}
                  className={`${isOutside ? "is-outside" : ""} ${selectedDate === key ? "is-selected" : ""} ${hasEvent ? "has-event" : ""}`}
                  aria-label={`${readableDate(key)}${hasEvent ? ", ada event" : ""}`}
                  aria-pressed={selectedDate === key}
                  onClick={() => selectDate(key)}
                >
                  <span>{day.getDate()}</span>
                  {hasEvent && <i aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <div className="visitor-calendar-legend"><i /> Ada event pada tanggal tersebut</div>
        </section>

        <section className="visitor-agenda-panel" aria-live="polite">
          <span className="travel-eyebrow">AGENDA PILIHAN</span>
          <h2>{selectedDate ? readableDate(selectedDate, { dateStyle: "full" }) : "Pilih tanggal"}</h2>
          <p>Jadwal dan harga tiket mengikuti tanggal yang dipilih.</p>
          <div className="visitor-agenda-list">
            {loading ? <p className="visitor-events-loading" role="status">Memuat jadwal dan harga…</p> : error ? (
              <p className="travel-empty">Jadwal untuk tanggal ini belum dapat ditampilkan.</p>
            ) : eventsOnDate.length ? eventsOnDate.map((event) => {
              const destination = catalog.destinations.find((item) => item.id === event.destination_id);
              const remaining = event.ticket_capacity === null
                ? null
                : Math.max(0, event.ticket_capacity - event.tickets_sold - event.tickets_reserved);
              const price = travelerType === "wisman" ? event.wismanPrice : event.wisnusPrice;
              return (
                <article className="visitor-agenda-card" key={event.id}>
                  <span>{event.event_type}</span>
                  <h3>{event.title}</h3>
                  <div className="visitor-agenda-meta">
                    <span><MapPin size={13} />{destination?.name ?? "Bali"} · {destination?.district ?? "Bali"}</span>
                    <span><Clock3 size={13} />{readableDate(baliDate(event.starts_at), { dateStyle: "medium" })} — {readableDate(baliDate(event.ends_at), { dateStyle: "medium" })}</span>
                    <span><TicketCheck size={13} />{remaining === null ? "Ketersediaan terbuka" : `${remaining} tiket tersedia`}</span>
                  </div>
                  <div className="visitor-agenda-footer">
                    <strong>{price > 0 ? `Mulai ${rupiah(price)}` : "Harga cek saat pesan"}</strong>
                    <Link href={`/visitor/booking?destination=${encodeURIComponent(event.destination_id)}&event=${encodeURIComponent(event.id)}&date=${encodeURIComponent(selectedDate)}`}>
                      Pilih tiket <ChevronRight size={15} />
                    </Link>
                  </div>
                </article>
              );
            }) : <p className="travel-empty">{error ? "Jadwal untuk tanggal ini belum dapat ditampilkan." : "Belum ada event terjadwal pada tanggal ini. Pilih tanggal bertanda titik atau lihat promo di bawah."}</p>}
          </div>
        </section>
      </div>

      {error && <div className="visitor-event-error" role="alert">{error}</div>}

      <section className="visitor-events-section">
        <span className="travel-eyebrow">KODE PROMO AKTIF</span>
        <h2>Penawaran spesial untuk perjalananmu</h2>
        <p>Gunakan kode promo saat booking. Syarat minimum pembelian dan masa berlaku terlihat pada setiap penawaran.</p>
        {catalog.promotions.length ? (
          <div className="visitor-promo-grid">
            {catalog.promotions.map((promotion) => (
              <article className="visitor-promo-card" key={promotion.code}>
                <span><Gift size={13} /> Kode promo</span>
                <div>
                  <strong>{promotion.title}</strong>
                  <small>{promotion.discount_type === "percentage" ? `Diskon ${promotion.discount_value}%` : `Potongan ${rupiah(promotion.discount_value)}`}</small>
                  <small>Min. transaksi {rupiah(promotion.minimum_purchase)}</small>
                  <small>{promotion.ends_at ? `Berakhir ${readableDate(baliDate(promotion.ends_at), { dateStyle: "medium" })}` : "Selama kuota promo tersedia"}</small>
                </div>
                <code>{promotion.code}</code>
              </article>
            ))}
          </div>
        ) : <p className="travel-empty">{loading ? "Memuat promo aktif…" : "Belum ada promo aktif. Cek kembali untuk penawaran terbaru."}</p>}
      </section>

      <section className="visitor-events-section">
        <span className="travel-eyebrow">HARGA SESUAI TANGGAL</span>
        <h2>Destinasi & harga tiket</h2>
        <p>Harga tiket mengikuti tanggal pilihan. Kode promo yang memenuhi syarat dapat dimasukkan saat pemesanan.</p>
        <div className="booking-traveler-options visitor-events-traveler-options">
          <label className={travelerType === "wisnus" ? "is-selected" : ""}>
            <input type="radio" name="event-traveler-type" checked={travelerType === "wisnus"} onChange={() => setTravelerType("wisnus")} />
            <span><strong>WISNUS</strong><small>Wisatawan Nusantara</small></span>
          </label>
          <label className={travelerType === "wisman" ? "is-selected" : ""}>
            <input type="radio" name="event-traveler-type" checked={travelerType === "wisman"} onChange={() => setTravelerType("wisman")} />
            <span><strong>WISMAN</strong><small>Wisatawan Mancanegara</small></span>
          </label>
        </div>
        {loading ? <p className="visitor-events-loading" role="status">Memuat harga untuk tanggal pilihan…</p> : error ? (
          <p className="travel-empty">Harga destinasi belum dapat ditampilkan untuk tanggal ini.</p>
        ) : (
          <div className="visitor-promo-destinations">
            {catalog.destinations.slice(0, 6).map((destination) => {
              const price = travelerType === "wisman" ? destination.wismanPrice : destination.wisnusPrice;
              return (
                <article className="visitor-promo-destination" key={destination.id}>
                  <Link className="visitor-promo-photo" href={`/visitor/explore/${encodeURIComponent(destination.id)}`}>
                    <Image src={destination.photo} alt={destination.photoAlt} fill sizes="(max-width: 680px) 92vw, (max-width: 900px) 45vw, 30vw" />
                  </Link>
                  <div>
                    <h3>{destination.name}</h3>
                    <p><MapPin size={13} /> {destination.district}, Bali · Berlaku {selectedDate ? readableDate(selectedDate, { dateStyle: "medium" }) : "tanggal pilihan"}</p>
                    <div className="visitor-promo-prices">
                      <span>Harga {travelerType.toUpperCase()} <strong>{rupiah(price)}</strong></span>
                    </div>
                    <Link href={`/visitor/booking?destination=${encodeURIComponent(destination.id)}&date=${encodeURIComponent(selectedDate)}`}>
                      Cek tiket & promo <ChevronRight size={15} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <VisitorTransactions />
    </div>
  );
}
