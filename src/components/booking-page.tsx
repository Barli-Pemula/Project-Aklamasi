"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Gift,
  MapPin,
  ShieldCheck,
  TicketCheck,
  Users,
} from "lucide-react";
import type { CatalogDestination } from "@/components/destination-card";
import { visitorDestinations } from "@/lib/destination-store";

type EventOption = {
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

type Promotion = {
  code: string;
  title: string;
  discount_type: "fixed" | "percentage";
  discount_value: number;
  max_discount: number | null;
  minimum_purchase: number;
  starts_at: string;
  ends_at: string | null;
};

type CatalogResponse = {
  destinations: CatalogDestination[];
  events: EventOption[];
  promotions: Promotion[];
};

type RewardInfo = {
  balance: number;
  reserved: number;
  settings: { rupiahPerPoint: number; serviceFeePerTicket: number } | null;
};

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

function dateInBali(value: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date(value));
}

function formatRupiah(amount: number) {
  return `Rp ${Math.max(0, amount).toLocaleString("id-ID")}`;
}

function onDate(event: EventOption, date: string) {
  return dateInBali(event.starts_at) <= date && dateInBali(event.ends_at) >= date;
}

export function BookingPage({
  destinationId,
  eventId,
  initialVisitDate,
}: {
  destinationId: string;
  eventId: string;
  initialVisitDate: string;
}) {
  const [visitDate, setVisitDate] = useState(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(initialVisitDate)) {
      const parsed = new Date(`${initialVisitDate}T00:00:00Z`);
      if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(initialVisitDate)) return initialVisitDate;
    }
    return baliToday();
  });
  const [catalog, setCatalog] = useState<CatalogResponse>({
    destinations: fallbackDestinations,
    events: [],
    promotions: [],
  });
  const [reward, setReward] = useState<RewardInfo | null>(null);
  const [selectedDestination, setSelectedDestination] = useState(destinationId);
  const [travelerType, setTravelerType] = useState<"wisnus" | "wisman">("wisnus");
  const [ticketType, setTicketType] = useState<"regular" | "event">(eventId ? "event" : "regular");
  const [selectedEvent, setSelectedEvent] = useState(eventId);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("virtual_account");
  const [promoCode, setPromoCode] = useState("");
  const [pointsUsed, setPointsUsed] = useState(0);
  const [identity, setIdentity] = useState({
    fullName: "",
    birthDate: "",
    identityNumber: "",
    country: "",
    passportExpiry: "",
  });
  const [identityDocument, setIdentityDocument] = useState<File | null>(null);
  const [catalogDate, setCatalogDate] = useState("");
  const loading = catalogDate !== visitDate;
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [redirectUrl, setRedirectUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/tourism/catalog?date=${encodeURIComponent(visitDate)}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Katalog dan harga untuk tanggal tersebut belum tersedia.");
        return response.json() as Promise<CatalogResponse>;
      })
      .then((data) => {
        if (!active) return;
        setCatalog({
          destinations: Array.isArray(data.destinations) && data.destinations.length ? data.destinations : fallbackDestinations,
          events: Array.isArray(data.events) ? data.events : [],
          promotions: Array.isArray(data.promotions) ? data.promotions : [],
        });
        const requestedEvent = eventId && Array.isArray(data.events)
          ? data.events.find((item) => item.id === eventId)
          : null;
        if (requestedEvent && dateInBali(requestedEvent.starts_at) > visitDate) {
          setVisitDate(dateInBali(requestedEvent.starts_at));
        }
        setCatalogDate(visitDate);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : "Katalog tidak dapat dimuat.");
          setCatalogDate(visitDate);
        }
      });
    return () => { active = false; };
  }, [eventId, visitDate]);

  useEffect(() => {
    let active = true;
    fetch("/api/visitor/rewards", { cache: "no-store" })
      .then(async (response) => response.ok ? response.json() as Promise<RewardInfo> : null)
      .then((data) => { if (active && data) setReward(data); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const destination = catalog.destinations.find((item) => item.id === selectedDestination);
  const eventsForDate = catalog.events.filter((event) =>
    event.destination_id === selectedDestination && onDate(event, visitDate),
  );
  const event = eventsForDate.find((item) => item.id === selectedEvent);
  const unitPrice = ticketType === "event"
    ? travelerType === "wisman" ? event?.wismanPrice ?? 0 : event?.wisnusPrice ?? 0
    : travelerType === "wisman" ? destination?.wismanPrice ?? 0 : destination?.wisnusPrice ?? 0;
  const subtotal = unitPrice * quantity;
  const serviceFee = (reward?.settings?.serviceFeePerTicket ?? 0) * quantity;
  const promotion = catalog.promotions.find((item) => item.code.toUpperCase() === promoCode.trim().toUpperCase());
  const promoIsValid = Boolean(promotion
    && subtotal >= Number(promotion.minimum_purchase));
  const discount = promoIsValid && promotion
    ? Math.min(
      promotion.discount_type === "percentage"
        ? Math.floor(subtotal * Math.min(promotion.discount_value, 100) / 100)
        : Math.min(promotion.discount_value, subtotal),
      promotion.max_discount ?? Number.MAX_SAFE_INTEGER,
    )
    : 0;
  const availablePoints = Math.max(0, (reward?.balance ?? 0) - (reward?.reserved ?? 0));
  const pointValue = reward?.settings?.rupiahPerPoint ?? 1;
  const maxPoints = Math.min(
    availablePoints,
    Math.floor(Math.max(0, subtotal + serviceFee - discount - 1) / pointValue),
  );
  const appliedPoints = Math.min(Math.max(0, pointsUsed), maxPoints);
  const total = subtotal + serviceFee - discount - appliedPoints * pointValue;
  const matchingPromotion = catalog.promotions[0];

  function updateIdentity(field: keyof typeof identity, value: string) {
    setIdentity((current) => ({ ...current, [field]: value }));
  }

  async function submitBooking(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    setError("");
    setNotice("");
    if (!destination) {
      setError("Pilih destinasi yang tersedia.");
      return;
    }
    if (ticketType === "event" && !event) {
      setError("Pilih event yang berlangsung pada tanggal kunjungan.");
      return;
    }
    if (unitPrice <= 0) {
      setError("Harga untuk pilihan tanggal dan kategori ini belum tersedia.");
      return;
    }
    if (travelerType === "wisman" && !identityDocument) {
      setError("Unggah halaman identitas paspor untuk verifikasi wisatawan mancanegara.");
      return;
    }
    if (promoCode && !promoIsValid) {
      setError("Kode promo tidak aktif atau minimum pembelian belum terpenuhi.");
      return;
    }

    setSubmitting(true);
    try {
      const booking = {
        destinationId: destination.id,
        visitDate,
        quantity,
        travelerType,
        ticketType,
        eventId: ticketType === "event" ? event?.id : null,
        promoCode: promoCode.trim(),
        pointsUsed: appliedPoints,
        paymentMethod,
        identity: {
          fullName: identity.fullName,
          birthDate: identity.birthDate,
          identityNumber: identity.identityNumber,
          country: identity.country,
          passportExpiry: identity.passportExpiry,
        },
      };
      const formData = new FormData();
      formData.set("booking", JSON.stringify(booking));
      if (identityDocument) formData.set("identityDocument", identityDocument);
      const response = await fetch("/api/transactions/checkout", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Pemesanan belum dapat dibuat.");
      setNotice("Pesanan tersimpan sebagai menunggu. Status berhasil hanya muncul setelah Midtrans mengonfirmasi pembayaran.");
      if (typeof result.redirectUrl === "string") setRedirectUrl(result.redirectUrl);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Pemesanan belum dapat dibuat.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="booking-page">
      <Link className="booking-back-link" href="/visitor/explore"><ArrowLeft size={16} /> Kembali ke eksplorasi</Link>
      <header className="booking-heading">
        <span className="travel-eyebrow">PEMESANAN TIKET</span>
        <h1>Rencanakan kunjunganmu</h1>
        <p>Pilih jadwal dan kategori wisatawan. Pembayaran baru dinyatakan berhasil setelah diverifikasi oleh Midtrans.</p>
      </header>

      <form className="booking-layout" onSubmit={submitBooking}>
        <div className="booking-main">
          <section className="booking-step-card">
            <div className="booking-step-heading"><span>1</span><div><h2>Destinasi dan tanggal</h2><p>Pilih tempat dan hari kunjungan.</p></div></div>
            <div className="booking-fields-grid">
              <label className="booking-field booking-field-wide">Destinasi
                <select value={selectedDestination} onChange={(e) => { setSelectedDestination(e.target.value); setSelectedEvent(""); }}>
                  <option value="">Pilih destinasi</option>
                  {catalog.destinations.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.district}</option>)}
                </select>
              </label>
              <label className="booking-field">Tanggal kunjungan
                <span className="booking-input-icon"><CalendarDays size={17} /><input type="date" min={baliToday()} value={visitDate} onChange={(e) => { setVisitDate(e.target.value); setSelectedEvent(""); }} required /></span>
              </label>
              <label className="booking-field">Jumlah pengunjung
                <span className="booking-input-icon"><Users size={17} /><input type="number" min={1} max={10} value={quantity} onChange={(e) => setQuantity(Math.min(10, Math.max(1, Number(e.target.value) || 1)))} required /></span>
              </label>
            </div>
            {loading && <p className="booking-inline-note">Memuat jadwal dan harga untuk tanggal pilihan…</p>}
            {destination && (
              <div className="booking-destination-summary">
                <Image src={destination.photo} alt={destination.photoAlt} width={92} height={72} />
                <div><strong>{destination.name}</strong><span><MapPin size={13} /> {destination.district}, Bali</span><small>Operasional {destination.schedule}</small></div>
              </div>
            )}
            {eventsForDate.length > 0 && (
              <div className="booking-event-selection">
                <span className="booking-field-title">Event pada tanggal pilihan</span>
                <label className="booking-radio-option">
                  <input type="radio" name="ticketType" checked={ticketType === "regular"} onChange={() => { setTicketType("regular"); setSelectedEvent(""); }} />
                  <span><strong>Tiket kunjungan reguler</strong><small>Jelajahi destinasi sesuai jam operasional.</small></span>
                </label>
                {eventsForDate.map((item) => {
                  const remaining = item.ticket_capacity === null
                    ? null
                    : Math.max(0, item.ticket_capacity - item.tickets_sold - item.tickets_reserved);
                  return (
                    <label className="booking-radio-option" key={item.id}>
                      <input type="radio" name="ticketType" disabled={remaining !== null && remaining < quantity} checked={ticketType === "event" && selectedEvent === item.id} onChange={() => { setTicketType("event"); setSelectedEvent(item.id); }} />
                      <span><strong>{item.title}</strong><small>{item.event_type} · {remaining === null ? "Ketersediaan terbuka" : `${remaining} tiket tersisa`}</small></span>
                      <b>{formatRupiah(travelerType === "wisman" ? item.wismanPrice : item.wisnusPrice)}</b>
                    </label>
                  );
                })}
              </div>
            )}
          </section>

          <section className="booking-step-card">
            <div className="booking-step-heading"><span>2</span><div><h2>Kategori dan identitas</h2><p>WISMAN dan WISNUS merupakan kategori pemesanan, bukan role akun.</p></div></div>
            <div className="booking-traveler-options">
              <label className={travelerType === "wisnus" ? "is-selected" : ""}>
                <input type="radio" name="traveler" value="wisnus" checked={travelerType === "wisnus"} onChange={() => { setTravelerType("wisnus"); setIdentityDocument(null); }} />
                <span><strong>Wisatawan Nusantara</strong><small>Verifikasi menggunakan KTP</small></span>
              </label>
              <label className={travelerType === "wisman" ? "is-selected" : ""}>
                <input type="radio" name="traveler" value="wisman" checked={travelerType === "wisman"} onChange={() => setTravelerType("wisman")} />
                <span><strong>Wisatawan Mancanegara</strong><small>Verifikasi menggunakan paspor</small></span>
              </label>
            </div>
            <div className="booking-fields-grid">
              <label className="booking-field booking-field-wide">Nama lengkap sesuai identitas
                <input autoComplete="name" value={identity.fullName} onChange={(e) => updateIdentity("fullName", e.target.value)} maxLength={120} required />
              </label>
              <label className="booking-field">Tanggal lahir
                <input type="date" max={baliToday()} value={identity.birthDate} onChange={(e) => updateIdentity("birthDate", e.target.value)} required />
              </label>
              <label className="booking-field">{travelerType === "wisnus" ? "Nomor Induk Kependudukan (NIK)" : "Nomor paspor"}
                <input autoComplete="off" inputMode={travelerType === "wisnus" ? "numeric" : "text"} value={identity.identityNumber} onChange={(e) => updateIdentity("identityNumber", travelerType === "wisnus" ? e.target.value.replace(/\D/g, "").slice(0, 16) : e.target.value.toUpperCase().slice(0, 20))} minLength={travelerType === "wisnus" ? 16 : 5} maxLength={travelerType === "wisnus" ? 16 : 20} required />
              </label>
              {travelerType === "wisman" && <>
                <label className="booking-field">Negara asal
                  <input autoComplete="country-name" value={identity.country} onChange={(e) => updateIdentity("country", e.target.value)} maxLength={80} required />
                </label>
                <label className="booking-field">Tanggal kedaluwarsa paspor
                  <input type="date" min={baliToday()} value={identity.passportExpiry} onChange={(e) => updateIdentity("passportExpiry", e.target.value)} required />
                </label>
              </>}
              <label className="booking-field booking-upload-field booking-field-wide">Unggah {travelerType === "wisnus" ? "foto KTP (opsional)" : "halaman identitas paspor"}
                <input type="file" accept="image/jpeg,image/png,application/pdf" required={travelerType === "wisman"} onChange={(e) => setIdentityDocument(e.target.files?.[0] ?? null)} />
                <small>JPG, PNG, atau PDF maksimal 5 MB. Dokumen dienkripsi dan hanya dapat ditinjau Pemerintah.</small>
              </label>
            </div>
            <div className="booking-privacy-note"><ShieldCheck size={17} /><span>Data identitas dienkripsi sebelum disimpan, hanya digunakan untuk verifikasi tiket, dan tidak ditampilkan pada profil pengunjung lain.</span></div>
          </section>

          <section className="booking-step-card">
            <div className="booking-step-heading"><span>3</span><div><h2>Promo, poin, dan pembayaran</h2><p>Rincian akhir dihitung ulang di server saat pesanan dibuat.</p></div></div>
            <div className="booking-fields-grid">
              <label className="booking-field">Kode promo
                <span className="booking-promo-input"><input value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder={matchingPromotion?.code ?? "Masukkan kode promo"} /><Gift size={17} /></span>
                {promoCode && <small className={promoIsValid ? "booking-valid-note" : "booking-error-note"}>{promoIsValid ? `${promotion?.title} diterapkan` : "Kode belum valid untuk pesanan ini."}</small>}
              </label>
              <label className="booking-field">Gunakan poin reward
                <span className="booking-input-icon"><Gift size={17} /><input type="number" min={0} max={maxPoints} value={appliedPoints} onChange={(e) => setPointsUsed(Math.min(maxPoints, Math.max(0, Number(e.target.value) || 0)))} /></span>
                <small>Saldo tersedia: {availablePoints.toLocaleString("id-ID")} poin{reward?.settings ? ` · ${formatRupiah(pointValue)} per poin` : ""}</small>
              </label>
              <fieldset className="booking-field booking-payment-options booking-field-wide">
                <legend>Metode pembayaran</legend>
                {[
                  ["virtual_account", "Virtual Account"],
                  ["bank_transfer", "Transfer bank"],
                  ["qris", "QRIS"],
                  ["ewallet", "E-wallet (GoPay / ShopeePay)"],
                ].map(([value, label]) => (
                  <label className="booking-payment-option" key={value}>
                    <input type="radio" name="paymentMethod" value={value} checked={paymentMethod === value} onChange={() => setPaymentMethod(value)} />
                    <CreditCard size={17} /><span>{label}</span>
                  </label>
                ))}
              </fieldset>
            </div>
          </section>
        </div>

        <aside className="booking-summary-card">
          <span className="travel-eyebrow">RINGKASAN PESANAN</span>
          <h2>{destination?.name ?? "Pilih destinasi"}</h2>
          <p><CalendarDays size={14} /> {new Date(`${visitDate}T00:00:00`).toLocaleDateString("id-ID", { dateStyle: "long" })}</p>
          <div className="booking-price-lines">
            <div><span>Harga tiket × {quantity}</span><strong>{formatRupiah(subtotal)}</strong></div>
            <div><span>Biaya layanan</span><strong>{formatRupiah(serviceFee)}</strong></div>
            <div><span>Diskon promo</span><strong>− {formatRupiah(discount)}</strong></div>
            <div><span>Poin digunakan</span><strong>− {formatRupiah(appliedPoints * pointValue)}</strong></div>
            <div className="booking-grand-total"><span>Total pembayaran</span><strong>{formatRupiah(total)}</strong></div>
          </div>
          {!reward?.settings && <p className="booking-inline-note">Rincian biaya final tersedia setelah pengaturan pembayaran tersambung.</p>}
          {error && <div className="booking-message booking-message-error" role="alert">{error}</div>}
          {notice && <div className="booking-message booking-message-success" role="status"><CheckCircle2 size={16} />{notice}</div>}
          {redirectUrl && <a className="button button-dark booking-submit" href={redirectUrl} rel="noreferrer">Bayar melalui Midtrans <TicketCheck size={16} /></a>}
          {!redirectUrl && <button className="button button-dark booking-submit" type="submit" disabled={submitting || loading || !reward?.settings}>
            {submitting ? "Menghubungkan pembayaran…" : <>Lanjutkan pembayaran <TicketCheck size={16} /></>}
          </button>}
          <p className="booking-secure-note"><ShieldCheck size={14} /> Pembayaran diproses melalui Midtrans. Tiket terbit setelah notifikasi pembayaran tervalidasi.</p>
          <Link className="booking-help-link" href="/visitor/events#my-tickets">Lihat tiket dan transaksi saya</Link>
        </aside>
      </form>
    </div>
  );
}
