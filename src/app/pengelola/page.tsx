import Link from "next/link";
import { CalendarDays, MapPin, TicketCheck, Users, ArrowUpRight } from "lucide-react";
import { destinations } from "@/lib/sagara-data";

export default function PengelolaDashboard() {
  return (
    <div className="manager-page">
      <header className="manager-page-header">
        <div>
          <p className="manager-kicker">Pengelola komunitas</p>
          <h1>Ruang kerja destinasi</h1>
          <p className="manager-lead">Pantau kegiatan lokal, kelola profil komunitas, dan periksa tiket pengunjung.</p>
        </div>
        <Link className="button button-dark manager-primary-action" href="/pengelola/validate">
          <TicketCheck size={17} /> Validasi tiket
        </Link>
      </header>

      <section className="manager-overview" aria-label="Ringkasan pengelolaan">
        <article className="manager-metric">
          <span className="manager-metric-icon"><MapPin size={19} /></span>
          <div><strong>{destinations.length}</strong><span>Destinasi terdaftar</span></div>
        </article>
        <article className="manager-metric">
          <span className="manager-metric-icon"><Users size={19} /></span>
          <div><strong>Komunitas</strong><span>Profil pengelola aktif</span></div>
        </article>
        <article className="manager-metric">
          <span className="manager-metric-icon"><CalendarDays size={19} /></span>
          <div><strong>Kegiatan</strong><span>Pantau jadwal kunjungan</span></div>
        </article>
      </section>

      <div className="manager-work-grid">
        <section className="manager-panel" id="community-profile">
          <div className="manager-panel-heading">
            <div><p className="manager-section-label">Profil lokal</p><h2>Komunitas pengelola</h2></div>
            <Users size={21} />
          </div>
          <p className="manager-panel-copy">Pastikan data komunitas dan peran lapangan tetap mudah dikenali oleh pengunjung serta mitra.</p>
          <div className="manager-detail-row"><span>Status</span><strong className="manager-status">Terdaftar</strong></div>
          <div className="manager-detail-row"><span>Peran</span><strong>Pengelola (Komunitas)</strong></div>
        </section>

        <section className="manager-panel" id="activities">
          <div className="manager-panel-heading">
            <div><p className="manager-section-label">Agenda</p><h2>Kegiatan terbaru</h2></div>
            <CalendarDays size={21} />
          </div>
          <div className="manager-empty">
            <span>Belum ada kegiatan baru</span>
            <p>Agenda kunjungan dan kegiatan komunitas yang sudah tercatat akan tampil di sini.</p>
          </div>
        </section>

        <section className="manager-panel manager-destinations">
          <div className="manager-panel-heading">
            <div><p className="manager-section-label">Data wilayah</p><h2>Destinasi yang dikelola</h2></div>
            <span className="manager-count">{destinations.length}</span>
          </div>
          <div className="manager-destination-list">
            {destinations.slice(0, 5).map((destination) => (
              <div className="manager-destination-row" key={`${destination.name}-${destination.district}`}>
                <span className="manager-destination-mark"><MapPin size={15} /></span>
                <div><strong>{destination.name}</strong><span>{destination.district}</span></div>
                <ArrowUpRight size={16} aria-hidden="true" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
