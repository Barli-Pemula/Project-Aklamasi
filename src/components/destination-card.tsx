import Image from "next/image";
import Link from "next/link";
import { Clock3, MapPin, Star, TicketCheck } from "lucide-react";
import type { VisitorDestination } from "@/lib/destination-store";

export type CatalogDestination = VisitorDestination & {
  rating: number | null;
  ratingCount: number;
  wisnusPrice: number;
  wismanPrice: number;
};

export function DestinationCard({
  destination,
  promo,
}: {
  destination: CatalogDestination;
  promo?: string;
}) {
  return (
    <article className="travel-card">
      <Link className="travel-card-photo" href={`/visitor/explore/${destination.id}`} aria-label={`Lihat detail ${destination.name}`}>
        <Image src={destination.photo} alt={destination.photoAlt} fill sizes="(max-width: 680px) 92vw, (max-width: 980px) 45vw, 30vw" />
        {promo && <span className="travel-card-promo">{promo}</span>}
      </Link>
      <div className="travel-card-body">
        <div className="travel-card-title-row">
          <div>
            <h3><Link href={`/visitor/explore/${destination.id}`}>{destination.name}</Link></h3>
            <span className="travel-card-location"><MapPin size={13} />{destination.district}, Bali</span>
          </div>
          <span className="travel-card-rating" aria-label={destination.rating ? `Rating ${destination.rating} dari 5` : "Belum ada rating"}>
            <Star size={14} fill={destination.rating ? "currentColor" : "none"} />
            {destination.rating ? destination.rating.toFixed(1) : "Baru"}
          </span>
        </div>
        <p className="travel-card-description">{destination.description}</p>
        <div className="travel-card-facts">
          <span><Clock3 size={13} />{destination.schedule}</span>
          {destination.ratingCount > 0 && <span>{destination.ratingCount} ulasan</span>}
        </div>
        <div className="travel-card-footer">
          <div><small>Tiket mulai dari</small><strong>Rp {destination.wisnusPrice.toLocaleString("id-ID")}</strong></div>
          <Link className="button button-dark" href={`/visitor/booking?destination=${encodeURIComponent(destination.id)}`}>
            <TicketCheck size={15} /> Pesan tiket
          </Link>
        </div>
      </div>
    </article>
  );
}
