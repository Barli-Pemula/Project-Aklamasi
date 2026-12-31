"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { CalendarDays, Check, MapPin, Search, TicketCheck } from "lucide-react";
import { visitorDestinations } from "@/lib/destination-store";

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [selectedId, setSelectedId] = useState(visitorDestinations[0].id);
  const [visitDate, setVisitDate] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState("");
  const categories = ["Semua", ...Array.from(new Set(visitorDestinations.map((item) => item.category)))];
  const filtered = useMemo(() => visitorDestinations.filter((item) =>
    (category === "Semua" || item.category === category) &&
    `${item.name} ${item.district} ${item.category}`.toLowerCase().includes(query.toLowerCase()),
  ), [category, query]);
  const selected = visitorDestinations.find((item) => item.id === selectedId) || visitorDestinations[0];
  const total = selected.ticketPrice * quantity;


  async function checkout() {
    setNotice("Memproses checkout...");
    const response = await fetch("/api/transactions/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ destinationId: selected.id, visitDate, quantity }),
    });
    const data = await response.json();
    if (!response.ok) {
      setNotice(data.error || "Checkout gagal.");
      return;
    }
    setNotice(data.message);
    if (data.redirectUrl) window.location.assign(data.redirectUrl);
  }

  return (
    <div className="explore-layout">
      <section>
        <div className="visitor-section-heading">
          <div><span className="eyebrow">EKSPOLORASI WISATA</span><h1>Temukan destinasi Bali</h1></div>
        </div>
        <div className="explore-tools">
          <label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama, wilayah, atau kategori" /></label>
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter kategori">
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div className="destination-grid destination-grid-wide">
          {filtered.map((destination) => (
            <article className={`destination-card${selected.id === destination.id ? " is-selected" : ""}`} key={destination.id}>
              <button type="button" className="destination-select" onClick={() => setSelectedId(destination.id)} aria-label={`Pilih ${destination.name}`}>
                {selected.id === destination.id && <Check size={14} />}
              </button>
              <div className="destination-photo">
                <Image src={destination.photo} alt={destination.photoAlt} fill sizes="(max-width: 680px) 100vw, 50vw" />
                {destination.photoCreditUrl
                  ? <a className="destination-photo-credit" href={destination.photoCreditUrl} target="_blank" rel="license noreferrer">{destination.photoCredit}</a>
                  : <span className="destination-photo-credit">{destination.photoCredit}</span>}
              </div>
              <div className="destination-card-body">
                <span className="destination-category">{destination.category}</span>
                <h3>{destination.name}</h3>
                <p>{destination.description}</p>
                <div className="facility-list">{destination.facilities.slice(0, 3).map((facility) => <span key={facility}>{facility}</span>)}</div>
                <div className="destination-meta"><span><MapPin size={14} /> {destination.district}</span><strong>Rp {destination.ticketPrice.toLocaleString("id-ID")}</strong></div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <aside className="checkout-panel">
        <span className="eyebrow">DETAIL PEMBELIAN</span>
        <h2>{selected.name}</h2>
        <p>{selected.description}</p>
        <label>Tanggal kunjungan<input type="date" value={visitDate} onChange={(event) => setVisitDate(event.target.value)} /></label>
        <label>Jumlah tiket<select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))}>{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((item) => <option value={item} key={item}>{item} tiket</option>)}</select></label>
        <div className="checkout-summary">
          <div><span>Harga per tiket</span><strong>Rp {selected.ticketPrice.toLocaleString("id-ID")}</strong></div>
          <div><span>Jumlah</span><strong>{quantity}</strong></div>
          <div className="checkout-total"><span>Total pembayaran</span><strong>Rp {total.toLocaleString("id-ID")}</strong></div>
        </div>
        {notice && <div className="inline-success" role="status">{notice}</div>}
        <button className="button button-dark button-wide" type="button" onClick={checkout} disabled={!visitDate}>
          <TicketCheck size={16} /> Checkout
        </button>
        <small className="checkout-note"><CalendarDays size={13} /> Pembayaran memerlukan koneksi internet.</small>
      </aside>
    </div>
  );
}
