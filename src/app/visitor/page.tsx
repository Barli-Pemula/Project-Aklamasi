import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, TicketCheck } from "lucide-react";
import { visitorDestinations } from "@/lib/destination-store";

export default function VisitorDashboard() {
  const recommendations = visitorDestinations
    .filter((item) => item.potential >= 72)
    .slice(0, 3);

  return (
    <div>
      <section className="visitor-hero">
        <div>
          <span className="eyebrow">DASHBOARD PENGUNJUNG</span>
          <h1>Temukan pengalaman terbaik Bali.</h1>
          <p>Eksplor destinasi, pilih jadwal kunjungan, dan beli tiket secara aman.</p>
        </div>
        <Link className="button button-dark" href="/visitor/explore">Jelajahi wisata <ArrowRight size={16} /></Link>
      </section>

      <section className="visitor-section">
        <div className="visitor-section-heading">
          <div><span className="eyebrow">REKOMENDASI UNTUKMU</span><h2>Destinasi pilihan</h2></div>
          <Link className="text-link" href="/visitor/explore">Lihat semua <ArrowRight size={14} /></Link>
        </div>
        <div className="destination-grid">
          {recommendations.map((destination) => (
            <article className="destination-card" key={destination.id}>
              <div className="destination-photo">
                <Image src={destination.photo} alt={destination.photoAlt} fill sizes="(max-width: 680px) 100vw, 33vw" />
                {destination.photoCreditUrl
                  ? <a className="destination-photo-credit" href={destination.photoCreditUrl} target="_blank" rel="license noreferrer">{destination.photoCredit}</a>
                  : <span className="destination-photo-credit">{destination.photoCredit}</span>}
              </div>
              <div className="destination-card-body">
                <span className="destination-category">{destination.category}</span>
                <h3>{destination.name}</h3>
                <p>{destination.description}</p>
                <div className="destination-meta">
                  <span><CalendarDays size={14} /> {destination.schedule}</span>
                  <strong>Rp {destination.ticketPrice.toLocaleString("id-ID")}</strong>
                </div>
                <Link className="button button-outline button-wide" href={`/visitor/explore/${destination.id}`}>
                  <TicketCheck size={15} /> Lihat destinasi
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
