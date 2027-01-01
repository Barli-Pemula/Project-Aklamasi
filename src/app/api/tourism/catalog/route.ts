import { NextResponse } from "next/server";
import { visitorDestinations } from "@/lib/destination-store";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";

function isDate(value: string | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
    && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value));
}

function todayInBali() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date());
}

export async function GET(request: Request) {
  const requestedDate = new URL(request.url).searchParams.get("date");
  const visitDate = isDate(requestedDate) ? requestedDate : todayInBali();
  if (!hasSupabaseServiceRole()) {
    return NextResponse.json({
      destinations: visitorDestinations.map((destination) => ({
        ...destination,
        rating: null,
        ratingCount: 0,
        wisnusPrice: destination.ticketPrice,
        wismanPrice: destination.ticketPrice,
      })),
      events: [],
      promotions: [],
    }, { headers: { "Cache-Control": "public, max-age=30" } });
  }

  const [destinationResult, priceResult, eventResult, promotionResult] = await Promise.all([
    supabaseRest("destinations", { method: "GET" }, "?is_active=eq.true&select=id,name,district,region,category,description,photo_path,photo_alt,photo_gallery,facilities,opening_hours,rating,rating_count&order=name.asc&limit=300"),
    supabaseRest("ticket_prices", { method: "GET" }, "?is_active=eq.true&select=destination_id,event_id,traveler_type,ticket_type,price,valid_from,valid_until&order=valid_from.desc&limit=1000"),
    supabaseRest("events", { method: "GET" }, `?status=eq.published&ends_at=gte.${encodeURIComponent(new Date().toISOString())}&select=id,destination_id,title,description,event_type,starts_at,ends_at,ticket_capacity,tickets_sold,tickets_reserved&order=starts_at.asc&limit=100`),
    supabaseRest("promotions", { method: "GET" }, `?is_active=eq.true&starts_at=lte.${encodeURIComponent(new Date().toISOString())}&select=code,title,discount_type,discount_value,max_discount,minimum_purchase,ends_at&order=ends_at.asc.nullslast&limit=30`),
  ]);

  const baseDestinations = Array.isArray(destinationResult) ? destinationResult : [];
  const prices = Array.isArray(priceResult) ? priceResult : [];
  const baseCatalog = new Map(visitorDestinations.map((item) => [item.name, item]));
  const destinations = baseDestinations.map((item) => {
    const original = baseCatalog.get(item.name);
    const currentPrices = prices.filter((price) =>
      price.destination_id === item.id
      && !price.event_id
      && price.valid_from <= visitDate
      && (!price.valid_until || price.valid_until >= visitDate),
    );
    const wisnusPrice = Number(currentPrices.find((price) => price.traveler_type === "wisnus")?.price ?? original?.ticketPrice ?? 0);
    const wismanPrice = Number(currentPrices.find((price) => price.traveler_type === "wisman")?.price ?? original?.ticketPrice ?? 0);
    return {
      ...original,
      ...item,
      photo: item.photo_path,
      galleryPhotos: Array.isArray(item.photo_gallery) && item.photo_gallery.length ? item.photo_gallery : [item.photo_path],
      photoCredit: original?.photoCredit ?? "Foto arsip destinasi SAGARA",
      photoCreditUrl: original?.photoCreditUrl,
      schedule: item.opening_hours,
      ticketPrice: wisnusPrice,
      wisnusPrice,
      wismanPrice,
      rating: item.rating === null ? null : Number(item.rating),
      ratingCount: Number(item.rating_count || 0),
    };
  });
  const events = Array.isArray(eventResult) ? eventResult.map((event) => {
    const eventPrices = prices.filter((price) =>
      price.event_id === event.id
      && price.valid_from <= visitDate
      && (!price.valid_until || price.valid_until >= visitDate),
    );
    return {
      ...event,
      wisnusPrice: Number(eventPrices.find((price) => price.traveler_type === "wisnus")?.price ?? 0),
      wismanPrice: Number(eventPrices.find((price) => price.traveler_type === "wisman")?.price ?? 0),
    };
  }) : [];

  const visiblePromotions = Array.isArray(promotionResult)
    ? promotionResult.filter((promotion) => !promotion.ends_at || Date.parse(promotion.ends_at) > Date.now())
    : [];
  const response = NextResponse.json({
    destinations,
    events,
    promotions: visiblePromotions,
  });
  response.headers.set("Cache-Control", "public, max-age=30, stale-while-revalidate=60");
  return response;
}
