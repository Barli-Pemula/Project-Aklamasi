"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Filter, Search } from "lucide-react";
import { visitorDestinations } from "@/lib/destination-store";
import { DestinationCard, type CatalogDestination } from "@/components/destination-card";

const categories = ["Semua", ...Array.from(new Set(visitorDestinations.map((item) => item.category)))];
const initialDestinations: CatalogDestination[] = visitorDestinations.map((item) => ({
  ...item,
  rating: null,
  ratingCount: 0,
  wisnusPrice: item.ticketPrice,
  wismanPrice: item.ticketPrice,
}));

export function ExplorePageClient({
  initialQuery,
  initialCategory,
  initialDate,
}: {
  initialQuery: string;
  initialCategory: string;
  initialDate: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(categories.includes(initialCategory) ? initialCategory : "Semua");
  const [visitDate, setVisitDate] = useState(initialDate);
  const [destinations, setDestinations] = useState(initialDestinations);
  const [activePromotion, setActivePromotion] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/tourism/catalog", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Katalog wisata belum dapat dimuat.");
        return response.json();
      })
      .then((data) => {
        if (active && Array.isArray(data.destinations) && data.destinations.length) {
          setDestinations(data.destinations);
        }
        if (active && Array.isArray(data.promotions)) {
          setActivePromotion(data.promotions[0]?.code || "");
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => destinations.filter((item) =>
    `${item.name} ${item.district} ${item.category}`.toLowerCase().includes(query.toLowerCase())
    && (category === "Semua" || item.category === category),
  ), [category, destinations, query]);

  return (
    <div className="explore-page">
      <header className="explore-page-heading">
        <div><span className="travel-eyebrow">JELAJAHI BALI</span><h1>Temukan destinasi pilihanmu</h1><p>Bandingkan tempat, jam kunjungan, dan harga tiket sebelum berangkat.</p></div>
      </header>
      <div className="explore-filter-bar">
        <label className="explore-search-input"><Search size={18} /><span className="sr-only">Cari destinasi</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama destinasi, kabupaten, atau kategori" /></label>
        <label className="explore-filter-select"><Filter size={17} /><span className="sr-only">Kategori wisata</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="explore-filter-date"><CalendarDays size={17} /><span className="sr-only">Tanggal kunjungan</span><input type="date" value={visitDate} onChange={(event) => setVisitDate(event.target.value)} /></label>
      </div>
      <div className="explore-results-heading"><strong>{visible.length} destinasi</strong><span>{visitDate ? `Tanggal pilihan: ${new Date(`${visitDate}T00:00:00`).toLocaleDateString("id-ID", { dateStyle: "long" })}` : "Harga dapat menyesuaikan kategori wisatawan dan tanggal"}</span></div>
      {visible.length ? (
        <div className="travel-card-grid">{visible.map((destination) => <DestinationCard key={destination.id} destination={destination} promo={activePromotion ? `Promo ${activePromotion}` : undefined} />)}</div>
      ) : (
        <div className="travel-empty explore-no-results"><Search size={24} /><strong>Destinasi tidak ditemukan</strong><span>Ubah kata pencarian atau pilih kategori lain.</span></div>
      )}
    </div>
  );
}
