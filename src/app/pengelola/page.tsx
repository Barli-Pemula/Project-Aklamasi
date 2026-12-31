import Link from "next/link";
import { CalendarDays, MapPin, TicketCheck, Users } from "lucide-react";
import { destinations } from "@/lib/sagara-data";

export default function PengelolaDashboard() {
  return (
    <div>
      <section className="visitor-hero">
        <div>
          <span className="eyebrow">DASHBOARD PENGELOLA (KOMUNITAS)</span>
          <h1>Kelola komunitas dan destinasi.</h1>
          <p>Pantau kegiatan, data destinasi, dan validasi tiket wisata.</p>
        </div>
        <Link className="button button-dark" href="/pengelola/validate"><TicketCheck size={16} /> Validasi tiket</Link>
      </section>
      <section className="visitor-section">
        <div className="destination-grid">
          <article className="destination-card" id="community-profile"><div className="destination-card-mark"><Users size={20} /></div><span className="destination-category">Komunitas</span><h3>Profil komunitas</h3><p>Informasi dan kegiatan lokal dapat dikelola oleh Pengelola.</p></article>
          <article className="destination-card" id="activities"><div className="destination-card-mark"><CalendarDays size={20} /></div><span className="destination-category">Kegiatan</span><h3>Aktivitas terbaru</h3><p>Pantau event dan jadwal kunjungan destinasi.</p></article>
          <article className="destination-card"><div className="destination-card-mark"><MapPin size={20} /></div><span className="destination-category">Destinasi</span><h3>{destinations.length} destinasi terdaftar</h3><p>Data destinasi yang tersedia untuk pengelolaan.</p></article>
        </div>
      </section>
    </div>
  );
}
