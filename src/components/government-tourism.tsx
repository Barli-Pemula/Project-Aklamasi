"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  CreditCard,
  FileCheck2,
  Gift,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  TicketCheck,
  Users,
  X,
} from "lucide-react";

type Stats = {
  uniqueVisitors: number;
  ticketsSold: number;
  ticketRevenue: number;
  wisnus: number;
  wisman: number;
  pendingPayments: number;
  pendingIdentityReviews: number;
  activeUsers: number;
};

type DestinationRow = {
  id: string;
  name: string;
  district: string;
  region: string;
  category: string;
  description: string;
  photo_path: string;
  photo_gallery: string[];
  opening_hours: string;
  is_active: boolean;
};

type EventRow = {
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
  status: string;
};

type PriceRow = {
  id: string;
  destination_id: string;
  event_id: string | null;
  traveler_type: string;
  ticket_type: string;
  price: number;
  valid_from: string;
  valid_until: string | null;
  is_active: boolean;
};

type TransactionRow = {
  id: string;
  order_id: string;
  destination_name: string;
  visit_date: string;
  quantity: number;
  total: number;
  payment_status: string;
  traveler_type: string;
  payment_type: string | null;
  created_at: string;
};

type IdentityRow = {
  id: string;
  transaction_id: string;
  traveler_type: string;
  review_status: string;
  has_document: boolean;
  created_at: string;
  review_note: string | null;
};

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  created_at: string;
};

type GovernmentData = {
  stats: Stats;
  visitMonths: { month: string; label: string; visits: number }[];
  transactions: TransactionRow[];
  destinations: DestinationRow[];
  events: EventRow[];
  prices: PriceRow[];
  identities: IdentityRow[];
  profiles: UserRow[];
  rewardSettings: {
    rupiah_per_point: number;
    points_per_thousand: number;
    points_per_visit: number;
    service_fee_per_ticket: number;
  } | null;
};

type IdentityDetail = {
  id: string;
  traveler_type: string;
  full_name: string;
  identity_type: string;
  identity_number: string;
  birth_date: string;
  country: string | null;
  passport_expiry: string | null;
  review_status: string;
  review_note: string | null;
  has_document: boolean;
};

type TabId = "overview" | "destinations" | "events" | "prices" | "transactions" | "identities" | "users" | "reports" | "calendar" | "rewards";

const tabs: { id: TabId; label: string; icon: typeof CalendarDays }[] = [
  { id: "overview", label: "Ikhtisar", icon: TicketCheck },
  { id: "destinations", label: "Destinasi", icon: MapPin },
  { id: "events", label: "Acara & festival", icon: CalendarDays },
  { id: "prices", label: "Harga tiket", icon: CreditCard },
  { id: "transactions", label: "Transaksi", icon: ArrowUpRight },
  { id: "identities", label: "Verifikasi identitas", icon: FileCheck2 },
  { id: "users", label: "Pengguna", icon: Users },
  { id: "reports", label: "Laporan", icon: ArrowDownToLine },
  { id: "calendar", label: "Kalender wisata", icon: CalendarDays },
  { id: "rewards", label: "Poin & reward", icon: Gift },
];

const money = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
const dateText = (value: string) => new Date(value).toLocaleDateString("id-ID", { dateStyle: "medium" });

function monthDays(value: Date) {
  const first = new Date(value.getFullYear(), value.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - ((first.getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

function dateKey(value: Date) {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
}

function dateKeyInBali(value: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date(value));
}

export function GovernmentTourism() {
  const [data, setData] = useState<GovernmentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<TabId>("overview");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [identityDetail, setIdentityDetail] = useState<IdentityDetail | null>(null);
  const [identityNote, setIdentityNote] = useState("");
  const [calendarMonth, setCalendarMonth] = useState<Date | null>(null);
  const [calendarDate, setCalendarDate] = useState("");
  const [reportFrom, setReportFrom] = useState("");
  const [reportTo, setReportTo] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/government/operations", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Data operasional belum dapat dimuat.");
      setData(result as GovernmentData);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Data operasional belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/government/operations", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Data operasional belum dapat dimuat.");
        if (active) setData(result as GovernmentData);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Data operasional belum dapat dimuat.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const eventsOnDate = useMemo(() => (data?.events ?? []).filter((event) =>
    dateKeyInBali(event.starts_at) <= calendarDate && dateKeyInBali(event.ends_at) >= calendarDate,
  ), [calendarDate, data?.events]);
  const days = useMemo(() => calendarMonth ? monthDays(calendarMonth) : [], [calendarMonth]);
  const activeTab = tabs.find((item) => item.id === tab);

  function openTab(nextTab: TabId) {
    if (nextTab === "calendar" && !calendarMonth) {
      const today = new Date();
      setCalendarMonth(today);
      setCalendarDate(dateKey(today));
    }
    setTab(nextTab);
  }

  async function apiRequest(url: string, method: "POST" | "PATCH", body: unknown) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Perubahan belum dapat disimpan.");
      setNotice(result.notification?.error
        ? `Perubahan tersimpan, tetapi pengiriman notifikasi gagal: ${result.notification.error}`
        : result.notification
          ? `Perubahan tersimpan. ${result.notification.sent} notifikasi WISMAN terkirim${result.notification.failed ? `; ${result.notification.failed} gagal` : ""}.`
          : "Perubahan berhasil disimpan.");
      await load();
      return result;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Perubahan belum dapat disimpan.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function createCatalogItem(event: FormEvent<HTMLFormElement>, kind: "destination" | "event" | "price") {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const item: Record<string, unknown> = Object.fromEntries(form.entries());
    if (kind === "destination") {
      item.id = String(item.name).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      item.facilities = ["Area parkir", "Toilet", "Area istirahat"];
      item.photo_gallery = String(item.photo_gallery || "").split(",").map((path) => path.trim()).filter(Boolean);
    }
    if (kind === "event") {
      item.ticket_capacity = item.ticket_capacity ? Number(item.ticket_capacity) : null;
      item.starts_at = new Date(String(item.starts_at)).toISOString();
      item.ends_at = new Date(String(item.ends_at)).toISOString();
    }
    if (kind === "price") {
      item.price = Number(item.price);
      item.event_id = item.event_id || null;
    }
    const result = await apiRequest("/api/government/catalog", "POST", { kind, item });
    if (result) formElement.reset();
  }

  async function reviewIdentity(status: "verified" | "rejected") {
    if (!identityDetail) return;
    const result = await apiRequest(`/api/government/identities/${encodeURIComponent(identityDetail.id)}`, "PATCH", {
      status,
      note: identityNote,
    });
    if (result) {
      setIdentityDetail(null);
      setIdentityNote("");
    }
  }

  async function openIdentity(id: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/government/identities/${encodeURIComponent(id)}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Data identitas tidak dapat dibuka.");
      setIdentityDetail(result.identity as IdentityDetail);
      setIdentityNote("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Data identitas tidak dapat dibuka.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="gov-tourism-page">
      <header className="gov-tourism-heading">
        <div><span className="travel-eyebrow">PEMERINTAH · SISTEM PARIWISATA DIGITAL</span><h1>Pusat Kendali Pariwisata Bali</h1><p>Data kunjungan, tiket, transaksi, destinasi, dan layanan wisata dalam satu ruang kerja.</p></div>
        <div className="gov-tourism-heading-actions">
          <button className="button button-outline" type="button" onClick={() => openTab("reports")}><ArrowDownToLine size={15} /> Atur laporan</button>
          <button className="button button-outline" type="button" onClick={() => void load()} disabled={loading}><RefreshCw size={15} /> Perbarui data</button>
        </div>
      </header>
      <nav className="gov-tourism-tabs" aria-label="Modul operasional pariwisata">
        {tabs.map(({ id, label, icon: Icon }) => <button type="button" className={tab === id ? "is-active" : ""} key={id} onClick={() => openTab(id)}><Icon size={16} />{label}</button>)}
      </nav>
      {error && <div className="gov-tourism-alert" role="alert"><CircleAlert size={17} />{error}<button type="button" onClick={() => void load()}>Coba lagi</button></div>}
      {notice && <div className="gov-tourism-notice" role="status"><Check size={16} />{notice}</div>}
      {loading && !data ? <div className="gov-tourism-loading" role="status">Menghubungkan ke basis data operasional…</div> : !data ? (
        <div className="gov-tourism-empty"><ShieldCheck size={24} /><h2>Data operasional belum terhubung</h2><p>Konfigurasikan Supabase dan jalankan migrasi pariwisata untuk mengaktifkan statistik serta manajemen.</p></div>
      ) : (
        <>
          <div className="gov-tourism-context"><ShieldCheck size={14} /> Data transaksi dan pengunjung hanya menghitung pembayaran yang telah dikonfirmasi gateway.</div>
          {tab === "overview" && <OverviewPanel data={data} setTab={openTab} />}
          {tab === "destinations" && <DestinationsPanel data={data} onCreate={createCatalogItem} busy={busy} onChange={apiRequest} />}
          {tab === "events" && <EventsPanel data={data} onCreate={createCatalogItem} busy={busy} onChange={apiRequest} />}
          {tab === "prices" && <PricesPanel data={data} onCreate={createCatalogItem} busy={busy} />}
          {tab === "transactions" && <TransactionsPanel data={data} />}
          {tab === "identities" && <IdentitiesPanel data={data} onOpen={openIdentity} busy={busy} />}
          {tab === "users" && <UsersPanel data={data} onChange={apiRequest} busy={busy} />}
          {tab === "reports" && <ReportsPanel from={reportFrom} to={reportTo} setFrom={setReportFrom} setTo={setReportTo} />}
          {tab === "calendar" && calendarMonth && <CalendarPanel data={data} days={days} month={calendarMonth} selectedDate={calendarDate} onSelect={setCalendarDate} onMove={(step) => setCalendarMonth((current) => current && new Date(current.getFullYear(), current.getMonth() + step, 1))} eventsOnDate={eventsOnDate} />}
          {tab === "rewards" && <RewardsSettingsPanel settings={data.rewardSettings} onSave={(item) => apiRequest("/api/government/catalog", "POST", { kind: "rewards", item })} busy={busy} />}
        </>
      )}
      {identityDetail && (
        <div className="gov-identity-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIdentityDetail(null); }}>
          <section className="gov-identity-modal" role="dialog" aria-modal="true" aria-labelledby="gov-identity-title">
            <button className="gov-modal-close" type="button" aria-label="Tutup detail identitas" onClick={() => setIdentityDetail(null)}><X size={18} /></button>
            <span className="travel-eyebrow">DATA TERBATAS · PEMERINTAH</span><h2 id="gov-identity-title">Tinjau identitas wisatawan</h2>
            <dl className="gov-identity-details">
              <div><dt>Nama</dt><dd>{identityDetail.full_name}</dd></div>
              <div><dt>Jenis dokumen</dt><dd>{identityDetail.identity_type}</dd></div>
              <div><dt>Nomor identitas</dt><dd>{identityDetail.identity_number}</dd></div>
              <div><dt>Tanggal lahir</dt><dd>{dateText(identityDetail.birth_date)}</dd></div>
              {identityDetail.country && <div><dt>Negara asal</dt><dd>{identityDetail.country}</dd></div>}
              {identityDetail.passport_expiry && <div><dt>Masa berlaku paspor</dt><dd>{dateText(identityDetail.passport_expiry)}</dd></div>}
            </dl>
            {identityDetail.has_document && <a className="button button-outline" href={`/api/government/identities/${encodeURIComponent(identityDetail.id)}/document`} target="_blank" rel="noreferrer">Unduh dokumen terenkripsi <ArrowDownToLine size={15} /></a>}
            {identityDetail.review_status === "pending" && <>
              <label className="gov-form-field gov-review-note">Catatan verifikasi (wajib untuk penolakan)
                <textarea value={identityNote} onChange={(event) => setIdentityNote(event.target.value)} maxLength={500} />
              </label>
              <div className="gov-modal-actions"><button className="button button-outline" type="button" disabled={busy || identityNote.trim().length < 5} onClick={() => void reviewIdentity("rejected")}>Tolak identitas</button><button className="button button-dark" type="button" disabled={busy || (identityDetail.traveler_type === "wisman" && !identityDetail.has_document)} onClick={() => void reviewIdentity("verified")}>Verifikasi identitas <Check size={15} /></button></div>
            </>}
          </section>
        </div>
      )}
      <span className="sr-only" aria-live="polite">{activeTab?.label}</span>
    </div>
  );
}

function OverviewPanel({ data, setTab }: { data: GovernmentData; setTab: (tab: TabId) => void }) {
  const metrics = [
    { label: "Pengunjung terverifikasi", value: data.stats.uniqueVisitors.toLocaleString("id-ID"), note: `${data.stats.wisnus.toLocaleString("id-ID")} WISNUS · ${data.stats.wisman.toLocaleString("id-ID")} WISMAN`, icon: Users },
    { label: "Tiket terjual", value: data.stats.ticketsSold.toLocaleString("id-ID"), note: `${data.stats.pendingPayments} pembayaran menunggu`, icon: TicketCheck },
    { label: "Pendapatan tiket", value: money(data.stats.ticketRevenue), note: "Pembayaran berhasil", icon: CreditCard },
    { label: "Perlu verifikasi", value: data.stats.pendingIdentityReviews.toLocaleString("id-ID"), note: `${data.stats.activeUsers} pengguna aktif`, icon: FileCheck2 },
  ];
  const maxVisits = Math.max(1, ...data.visitMonths.map((item) => item.visits));
  const travelerTotal = data.stats.wisnus + data.stats.wisman;
  const wisnusShare = travelerTotal ? data.stats.wisnus / travelerTotal * 100 : 0;
  return (
    <div className="gov-tourism-content">
      <section className="gov-metric-grid">{metrics.map(({ label, value, note, icon: Icon }) => <article className="gov-metric-card" key={label}><span className="gov-metric-icon"><Icon size={18} /></span><small>{label}</small><strong>{value}</strong><span>{note}</span></article>)}</section>
      <div className="gov-overview-grid">
        <section className="gov-panel gov-chart-panel">
          <div className="gov-panel-heading"><div><span className="travel-eyebrow">TREN KUNJUNGAN</span><h2>Kunjungan wisata per bulan</h2><p>Jumlah tiket berbayar berdasarkan tanggal kunjungan.</p></div><span className="gov-chart-legend"><i /> Kunjungan</span></div>
          <div className="gov-bar-chart" role="img" aria-label="Grafik kunjungan wisata bulanan">
            {data.visitMonths.map((month) => <div className="gov-bar-column" key={month.month} title={`${month.label}: ${month.visits} kunjungan`}><strong>{month.visits.toLocaleString("id-ID")}</strong><span style={{ height: `${Math.max(3, month.visits / maxVisits * 100)}%` }} /><small>{month.label}</small></div>)}
          </div>
        </section>
        <section className="gov-panel gov-mix-panel">
          <div className="gov-panel-heading"><div><span className="travel-eyebrow">KOMPOSISI WISATAWAN</span><h2>WISNUS & WISMAN</h2></div></div>
          <div className="gov-visitor-composition">
            <div
              className="gov-visitor-donut"
              role="img"
              aria-label={`Dari ${travelerTotal.toLocaleString("id-ID")} wisatawan, ${data.stats.wisnus.toLocaleString("id-ID")} WISNUS dan ${data.stats.wisman.toLocaleString("id-ID")} WISMAN`}
              style={{ background: `conic-gradient(#64836a 0 ${wisnusShare}%, #e5ece5 ${wisnusShare}% 100%)` }}
            >
              <div><strong>{travelerTotal.toLocaleString("id-ID")}</strong><span>Wisatawan</span></div>
            </div>
            <div className="gov-visitor-legend">
              <div><span><i aria-hidden="true" /> Wisatawan nusantara</span><strong>{data.stats.wisnus.toLocaleString("id-ID")}</strong></div>
              <div><span><i className="is-international" aria-hidden="true" /> Wisatawan mancanegara</span><strong>{data.stats.wisman.toLocaleString("id-ID")}</strong></div>
            </div>
          </div>
          <button className="gov-inline-action" type="button" onClick={() => setTab("identities")}>Tinjau identitas wisatawan <ChevronRight size={15} /></button>
        </section>
      </div>
      <section className="gov-panel gov-recent-transactions">
        <div className="gov-panel-heading">
          <div><span className="travel-eyebrow">AKTIVITAS TERBARU</span><h2>Transaksi terkini</h2><p>Pesanan terbaru; data identitas wisatawan tidak ditampilkan.</p></div>
          <button className="gov-inline-action" type="button" onClick={() => setTab("transactions")}>Semua transaksi <ChevronRight size={15} /></button>
        </div>
        {data.transactions.length ? (
          <div className="gov-table-wrap">
            <table className="gov-table">
              <thead><tr><th>Pesanan</th><th>Destinasi</th><th>Tanggal kunjungan</th><th>Jumlah</th><th>Kategori</th><th>Status</th><th>Total</th></tr></thead>
              <tbody>{data.transactions.slice(0, 6).map((transaction) => (
                <tr key={transaction.id}>
                  <td>{transaction.order_id}</td>
                  <td>{transaction.destination_name}</td>
                  <td>{transaction.visit_date}</td>
                  <td>{transaction.quantity}</td>
                  <td>{transaction.traveler_type?.toUpperCase()}</td>
                  <td><span className={`gov-payment-status status-${transaction.payment_status}`}>{transaction.payment_status}</span></td>
                  <td>{money(transaction.total)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="gov-empty-note">Belum ada transaksi yang tercatat.</p>}
      </section>
      <section className="gov-panel gov-shortcuts-panel"><div className="gov-panel-heading"><div><span className="travel-eyebrow">AKSES CEPAT</span><h2>Kelola layanan wisata</h2></div></div><div className="gov-shortcuts">{tabs.slice(1, 6).map(({ id, label, icon: Icon }) => <button type="button" key={id} onClick={() => setTab(id)}><Icon size={18} /><span>{label}</span><ChevronRight size={14} /></button>)}</div></section>
    </div>
  );
}

function DestinationsPanel({ data, onCreate, onChange, busy }: { data: GovernmentData; onCreate: (event: FormEvent<HTMLFormElement>, kind: "destination" | "event" | "price") => Promise<void>; onChange: (url: string, method: "POST" | "PATCH", body: unknown) => Promise<unknown>; busy: boolean }) {
  return (
    <div className="gov-management-grid">
      <section className="gov-panel">
        <div className="gov-panel-heading"><div><span className="travel-eyebrow">KATALOG AKTIF</span><h2>Destinasi wisata</h2></div><span className="gov-count-badge">{data.destinations.length}</span></div>
        <div className="gov-record-list">{data.destinations.map((item) => <article className="gov-record" key={item.id}><div><strong>{item.name}</strong><span>{item.district} · {item.category}</span><small>{item.opening_hours}</small></div><button type="button" className={`gov-status-toggle ${item.is_active ? "is-on" : ""}`} aria-label={`${item.is_active ? "Nonaktifkan" : "Aktifkan"} ${item.name}`} disabled={busy} onClick={() => void onChange("/api/government/catalog", "PATCH", { kind: "destination", id: item.id, changes: { is_active: !item.is_active } })}>{item.is_active ? "Aktif" : "Nonaktif"}</button></article>)}</div>
      </section>
      <section className="gov-panel">
        <div className="gov-panel-heading"><div><span className="travel-eyebrow">TAMBAH KATALOG</span><h2>Destinasi baru</h2></div><Plus size={19} /></div>
        <form className="gov-form-grid" onSubmit={(event) => void onCreate(event, "destination")}>
          <label className="gov-form-field">Nama destinasi<input name="name" maxLength={100} required /></label>
          <label className="gov-form-field">Kabupaten/kota<input name="district" maxLength={100} required /></label>
          <label className="gov-form-field">Wilayah<input name="region" maxLength={60} required /></label>
          <label className="gov-form-field">Kategori<input name="category" maxLength={80} required /></label>
          <label className="gov-form-field gov-form-wide">Deskripsi<textarea name="description" minLength={10} maxLength={1000} required /></label>
          <label className="gov-form-field">Path foto lokal<input name="photo_path" placeholder="/destinasi.jpg" required /></label>
          <label className="gov-form-field gov-form-wide">Foto galeri tambahan<input name="photo_gallery" placeholder="/foto-2.jpg, /foto-3.jpg" /><small>Pisahkan path foto lokal dengan koma; maksimal 10 foto.</small></label>
          <label className="gov-form-field">Jam operasional<input name="opening_hours" defaultValue="08.00–17.00 WITA" required /></label>
          <button className="button button-dark gov-form-wide" type="submit" disabled={busy}>Simpan destinasi</button>
        </form>
      </section>
    </div>
  );
}

function EventsPanel({ data, onCreate, onChange, busy }: { data: GovernmentData; onCreate: (event: FormEvent<HTMLFormElement>, kind: "destination" | "event" | "price") => Promise<void>; onChange: (url: string, method: "POST" | "PATCH", body: unknown) => Promise<unknown>; busy: boolean }) {
  return (
    <div className="gov-management-grid">
      <section className="gov-panel">
        <div className="gov-panel-heading"><div><span className="travel-eyebrow">JADWAL KEGIATAN</span><h2>Acara dan festival</h2></div><span className="gov-count-badge">{data.events.length}</span></div>
        <div className="gov-record-list">{data.events.map((item) => <article className="gov-record" key={item.id}><div><strong>{item.title}</strong><span>{data.destinations.find((destination) => destination.id === item.destination_id)?.name ?? item.destination_id} · {item.event_type}</span><small>{dateText(item.starts_at)} — {dateText(item.ends_at)} · {item.tickets_sold} terjual</small></div><select aria-label={`Status ${item.title}`} value={item.status} disabled={busy} onChange={(event) => void onChange("/api/government/catalog", "PATCH", { kind: "event", id: item.id, changes: { status: event.target.value } })}><option value="draft">Draft</option><option value="published">Terbit</option><option value="cancelled">Dibatalkan</option></select></article>)}</div>
      </section>
      <section className="gov-panel"><div className="gov-panel-heading"><div><span className="travel-eyebrow">JADWALKAN</span><h2>Acara baru</h2></div><Plus size={19} /></div>
        <form className="gov-form-grid" onSubmit={(event) => void onCreate(event, "event")}>
          <label className="gov-form-field gov-form-wide">Destinasi<select name="destination_id" required defaultValue=""><option value="" disabled>Pilih destinasi</option>{data.destinations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label className="gov-form-field gov-form-wide">Nama acara<input name="title" maxLength={160} required /></label>
          <label className="gov-form-field">Jenis acara<input name="event_type" defaultValue="Festival" required /></label>
          <label className="gov-form-field">Kapasitas tiket<input type="number" min={1} name="ticket_capacity" placeholder="Tidak terbatas" /></label>
          <label className="gov-form-field">Mulai<input type="datetime-local" name="starts_at" required /></label>
          <label className="gov-form-field">Berakhir<input type="datetime-local" name="ends_at" required /></label>
          <label className="gov-form-field gov-form-wide">Deskripsi<textarea name="description" maxLength={2000} /></label>
          <button className="button button-dark gov-form-wide" type="submit" disabled={busy}>Simpan sebagai draft</button>
        </form>
      </section>
    </div>
  );
}

function PricesPanel({ data, onCreate, busy }: { data: GovernmentData; onCreate: (event: FormEvent<HTMLFormElement>, kind: "destination" | "event" | "price") => Promise<void>; busy: boolean }) {
  return <div className="gov-management-grid">
    <section className="gov-panel"><div className="gov-panel-heading"><div><span className="travel-eyebrow">DAFTAR TARIF</span><h2>Harga tiket berlaku</h2></div></div><div className="gov-table-wrap"><table className="gov-table"><thead><tr><th>Destinasi/event</th><th>Kategori</th><th>Jenis</th><th>Harga</th><th>Berlaku mulai</th></tr></thead><tbody>{data.prices.map((item) => <tr key={item.id}><td>{item.event_id ? data.events.find((event) => event.id === item.event_id)?.title ?? item.destination_id : data.destinations.find((destination) => destination.id === item.destination_id)?.name ?? item.destination_id}</td><td>{item.traveler_type === "wisnus" ? "WISNUS" : "WISMAN"}</td><td>{item.ticket_type}</td><td>{money(item.price)}</td><td>{item.valid_from}</td></tr>)}</tbody></table></div></section>
    <section className="gov-panel"><div className="gov-panel-heading"><div><span className="travel-eyebrow">TARIF BARU</span><h2>Atur harga tiket</h2></div><Plus size={19} /></div><form className="gov-form-grid" onSubmit={(event) => void onCreate(event, "price")}>
      <label className="gov-form-field gov-form-wide">Destinasi<select name="destination_id" required defaultValue=""><option value="" disabled>Pilih destinasi</option>{data.destinations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label className="gov-form-field gov-form-wide">Acara (opsional)<select name="event_id" defaultValue=""><option value="">Tiket kunjungan reguler</option>{data.events.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      <label className="gov-form-field">Kategori wisatawan<select name="traveler_type"><option value="wisnus">WISNUS</option><option value="wisman">WISMAN</option></select></label>
      <label className="gov-form-field">Jenis tiket<input name="ticket_type" defaultValue="regular" required /></label>
      <label className="gov-form-field">Harga (rupiah)<input type="number" name="price" min={0} step={1000} required /></label>
      <label className="gov-form-field">Berlaku mulai<input type="date" name="valid_from" required /></label>
      <label className="gov-form-field">Berlaku hingga<input type="date" name="valid_until" /></label>
      <button className="button button-dark gov-form-wide" type="submit" disabled={busy}>Simpan harga</button>
    </form></section>
  </div>;
}

function TransactionsPanel({ data }: { data: GovernmentData }) {
  return <section className="gov-panel"><div className="gov-panel-heading"><div><span className="travel-eyebrow">PEMBAYARAN & TIKET</span><h2>Transaksi terbaru</h2></div><span className="gov-count-badge">{data.transactions.length}</span></div><div className="gov-table-wrap"><table className="gov-table"><thead><tr><th>Pesanan</th><th>Destinasi</th><th>Kunjungan</th><th>Jumlah</th><th>Kategori</th><th>Status</th><th>Total</th></tr></thead><tbody>{data.transactions.map((item) => <tr key={item.id}><td>{item.order_id}</td><td>{item.destination_name}</td><td>{item.visit_date}</td><td>{item.quantity}</td><td>{item.traveler_type?.toUpperCase()}</td><td><span className={`gov-payment-status status-${item.payment_status}`}>{item.payment_status}</span></td><td>{money(item.total)}</td></tr>)}</tbody></table></div><p className="gov-table-note">Data identitas wisatawan tidak ditampilkan pada daftar transaksi.</p></section>;
}

function IdentitiesPanel({ data, onOpen, busy }: { data: GovernmentData; onOpen: (id: string) => Promise<void>; busy: boolean }) {
  return <section className="gov-panel"><div className="gov-panel-heading"><div><span className="travel-eyebrow">AKSES KHUSUS PEMERINTAH</span><h2>Verifikasi KTP dan paspor</h2><p>Data sensitif hanya dibuka saat peninjauan individual.</p></div><span className="gov-count-badge">{data.identities.filter((item) => item.review_status === "pending").length} menunggu</span></div><div className="gov-record-list">{data.identities.map((item) => <article className="gov-record" key={item.id}><div><strong>{item.traveler_type === "wisnus" ? "Wisatawan Nusantara · KTP" : "Wisatawan Mancanegara · Paspor"}</strong><span>Transaksi {item.transaction_id.slice(0, 8).toUpperCase()}</span><small>{dateText(item.created_at)} · {item.has_document ? "Dokumen tersedia" : "Tanpa unggahan"}</small></div><div className="gov-record-actions"><span className={`gov-review-status is-${item.review_status}`}>{item.review_status}</span><button className="button button-outline" type="button" disabled={busy} onClick={() => void onOpen(item.id)}>Tinjau</button></div></article>)}</div></section>;
}

function UsersPanel({ data, onChange, busy }: { data: GovernmentData; onChange: (url: string, method: "POST" | "PATCH", body: unknown) => Promise<unknown>; busy: boolean }) {
  return <section className="gov-panel"><div className="gov-panel-heading"><div><span className="travel-eyebrow">AKSES AKUN</span><h2>Manajemen pengguna</h2></div><span className="gov-count-badge">{data.profiles.length} akun</span></div><div className="gov-table-wrap"><table className="gov-table"><thead><tr><th>Pengguna</th><th>Email</th><th>Role</th><th>Status akun</th><th>Dibuat</th></tr></thead><tbody>{data.profiles.map((user) => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td>{user.role}</td><td><select aria-label={`Status akun ${user.name}`} value={user.status} disabled={busy} onChange={(event) => void onChange(`/api/government/users/${encodeURIComponent(user.id)}`, "PATCH", { status: event.target.value })}><option value="active">Aktif</option><option value="pending">Menunggu</option><option value="suspended">Ditangguhkan</option></select></td><td>{dateText(user.created_at)}</td></tr>)}</tbody></table></div></section>;
}

function ReportsPanel({ from, to, setFrom, setTo }: { from: string; to: string; setFrom: (value: string) => void; setTo: (value: string) => void }) {
  const query = new URLSearchParams();
  if (from) query.set("from", from);
  if (to) query.set("to", to);
  return <section className="gov-panel gov-report-panel"><div><span className="travel-eyebrow">LAPORAN KUNJUNGAN</span><h2>Unduh data transaksi dan kunjungan</h2><p>Laporan CSV hanya berisi transaksi dengan pembayaran yang telah berhasil. Nomor identitas tidak disertakan.</p></div><div className="gov-report-filters"><label className="gov-form-field">Dari tanggal<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label><label className="gov-form-field">Sampai tanggal<input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label><a className="button button-dark" href={`/api/government/reports${query.size ? `?${query}` : ""}`}><ArrowDownToLine size={16} /> Unduh laporan CSV</a></div></section>;
}

function CalendarPanel({ data, days, month, selectedDate, onSelect, onMove, eventsOnDate }: { data: GovernmentData; days: Date[]; month: Date; selectedDate: string; onSelect: (date: string) => void; onMove: (step: number) => void; eventsOnDate: EventRow[] }) {
  return <div className="gov-calendar-layout"><section className="gov-panel gov-calendar-panel"><div className="gov-calendar-heading"><button type="button" aria-label="Bulan sebelumnya" onClick={() => onMove(-1)}><ChevronLeft size={18} /></button><h2>{month.toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</h2><button type="button" aria-label="Bulan selanjutnya" onClick={() => onMove(1)}><ChevronRight size={18} /></button></div><div className="gov-calendar-grid gov-calendar-weekdays">{["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((day) => <span key={day}>{day}</span>)}</div><div className="gov-calendar-grid">{days.map((date) => { const key = dateKey(date); const hasEvent = data.events.some((event) => dateKeyInBali(event.starts_at) <= key && dateKeyInBali(event.ends_at) >= key); return <button type="button" key={key} className={`${date.getMonth() === month.getMonth() ? "" : "is-outside"} ${selectedDate === key ? "is-selected" : ""} ${hasEvent ? "has-event" : ""}`} onClick={() => onSelect(key)}><span>{date.getDate()}</span>{hasEvent && <i aria-label="Ada acara" />}</button>; })}</div><div className="gov-calendar-legend"><i /> Jadwal kegiatan wisata</div></section><section className="gov-panel gov-calendar-agenda"><span className="travel-eyebrow">AGENDA HARIAN</span><h2>{new Date(`${selectedDate}T00:00:00`).toLocaleDateString("id-ID", { dateStyle: "full" })}</h2>{eventsOnDate.length ? eventsOnDate.map((event) => <article key={event.id}><span>{event.event_type}</span><strong>{event.title}</strong><small><MapPin size={13} /> {data.destinations.find((destination) => destination.id === event.destination_id)?.name}</small><small><Clock3 size={13} /> {new Date(event.starts_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Makassar" })} WITA · {event.status}</small><b>{event.ticket_capacity === null ? "Kapasitas terbuka" : `${Math.max(0, event.ticket_capacity - event.tickets_sold - event.tickets_reserved)} tiket tersedia`}</b></article>) : <p className="gov-empty-note">Belum ada acara terjadwal pada hari ini.</p>}</section></div>;
}

function RewardsSettingsPanel({ settings, onSave, busy }: { settings: GovernmentData["rewardSettings"]; onSave: (item: Record<string, number>) => Promise<unknown>; busy: boolean }) {
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await onSave(Object.fromEntries([...form.entries()].map(([key, value]) => [key, Number(value)])));
  }
  return <div className="gov-management-grid"><section className="gov-panel gov-reward-info"><span className="travel-eyebrow">LOYALTY PROGRAM</span><h2>Pengaturan poin & reward</h2><p>Poin dari pembelian baru dicatat setelah Midtrans mengonfirmasi pembayaran. Poin kunjungan diberikan saat tiket dipindai di lokasi.</p><div><Gift size={20} /><span>Saldo poin dan riwayat penukaran tiap pengunjung tetap bersifat privat.</span></div></section><section className="gov-panel"><div className="gov-panel-heading"><div><span className="travel-eyebrow">KONFIGURASI</span><h2>Nilai reward aktif</h2></div></div><form className="gov-form-grid" onSubmit={(event) => void submit(event)}><label className="gov-form-field">Nilai rupiah per poin<input type="number" name="rupiah_per_point" min={1} defaultValue={settings?.rupiah_per_point ?? 1} required /></label><label className="gov-form-field">Poin per Rp 1.000<input type="number" name="points_per_thousand" min={0} defaultValue={settings?.points_per_thousand ?? 1} required /></label><label className="gov-form-field">Poin per kunjungan<input type="number" name="points_per_visit" min={0} defaultValue={settings?.points_per_visit ?? 10} required /></label><label className="gov-form-field">Biaya layanan per tiket<input type="number" name="service_fee_per_ticket" min={0} defaultValue={settings?.service_fee_per_ticket ?? 0} required /></label><button className="button button-dark gov-form-wide" type="submit" disabled={busy}>Simpan pengaturan reward</button></form></section></div>;
}
