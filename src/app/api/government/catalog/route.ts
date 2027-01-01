import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";
import { notifyWisManEvent } from "@/lib/web-push";

type CatalogKind = "destination" | "event" | "price" | "promotion" | "rewards";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown, minimum = 1, maximum = 240): value is string {
  return typeof value === "string" && value.trim().length >= minimum && value.trim().length <= maximum;
}

function positiveInteger(value: unknown, minimum = 0) {
  return Number.isSafeInteger(Number(value)) && Number(value) >= minimum;
}

function validInstant(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function validDate(value: unknown): value is string {
  return typeof value === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
    && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
}

async function authorize() {
  const session = await getSession();
  if (!session) return { error: NextResponse.json({ error: "Silakan login." }, { status: 401 }) };
  if (session.role !== "pemerintah") {
    return { error: NextResponse.json({ error: "Akses hanya untuk Pemerintah." }, { status: 403 }) };
  }
  if (!hasSupabaseServiceRole()) {
    return { error: NextResponse.json({ error: "Database pengelolaan belum dikonfigurasi." }, { status: 503 }) };
  }
  return { session };
}

export async function POST(request: Request) {
  const access = await authorize();
  if (access.error) return access.error;

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!isObject(parsed)) return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    body = parsed;
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const kind = body.kind as CatalogKind;
  const item = isObject(body.item) ? body.item : {};
  let table: string;
  let row: Record<string, unknown>;

  if (kind === "destination") {
    if (
      !text(item.id, 3, 50) || !/^[a-z0-9-]+$/.test(item.id)
      || !text(item.name, 2, 100) || !text(item.district, 2, 100)
      || !text(item.region, 2, 60) || !text(item.category, 2, 80)
      || !text(item.description, 10, 1000)
      || !text(item.photo_path, 2, 200) || !item.photo_path.startsWith("/")
      || (Array.isArray(item.photo_gallery) && (item.photo_gallery.length > 10 || item.photo_gallery.some((photo) => !text(photo, 2, 200) || !photo.startsWith("/"))))
      || !text(item.opening_hours, 3, 80)
    ) return NextResponse.json({ error: "Lengkapi nama, wilayah, deskripsi, foto lokal, dan jam buka destinasi." }, { status: 400 });
    table = "destinations";
    row = {
      id: item.id,
      name: item.name.trim(),
      district: item.district.trim(),
      region: item.region.trim(),
      category: item.category.trim(),
      description: item.description.trim(),
      photo_path: item.photo_path,
      photo_alt: text(item.photo_alt, 4, 240) ? item.photo_alt.trim() : item.name.trim(),
      photo_gallery: Array.isArray(item.photo_gallery) ? item.photo_gallery : [],
      opening_hours: item.opening_hours.trim(),
      facilities: Array.isArray(item.facilities) ? item.facilities.filter((value): value is string => text(value, 1, 80)).slice(0, 20) : [],
      is_active: true,
    };
  } else if (kind === "event") {
    if (
      !text(item.destination_id, 3, 50) || !text(item.title, 3, 160)
      || !text(item.description, 0, 2000) || !text(item.event_type, 2, 60)
      || !validInstant(item.starts_at) || !validInstant(item.ends_at)
      || Date.parse(item.ends_at) <= Date.parse(item.starts_at)
      || (item.ticket_capacity !== null && item.ticket_capacity !== undefined && !positiveInteger(item.ticket_capacity, 1))
    ) return NextResponse.json({ error: "Data acara dan rentang tanggal tidak valid." }, { status: 400 });
    table = "events";
    row = {
      destination_id: item.destination_id,
      title: item.title.trim(),
      description: item.description.trim(),
      event_type: item.event_type.trim(),
      starts_at: item.starts_at,
      ends_at: item.ends_at,
      ticket_capacity: item.ticket_capacity ?? null,
      status: "draft",
      created_by: access.session.id,
    };
  } else if (kind === "price") {
    if (
      !text(item.destination_id, 3, 50)
      || (item.event_id !== null && item.event_id !== undefined && !/^[0-9a-f-]{36}$/i.test(String(item.event_id)))
      || !["wisnus", "wisman"].includes(String(item.traveler_type))
      || !["regular", "event"].includes(String(item.ticket_type))
      || (Boolean(item.event_id) && item.ticket_type !== "event")
      || (item.ticket_type === "event" && !item.event_id)
      || !positiveInteger(item.price, 0)
      || !validDate(item.valid_from)
      || (item.valid_until && !validDate(item.valid_until))
      || (item.valid_until && item.valid_until < item.valid_from)
    ) return NextResponse.json({ error: "Data harga tiket tidak valid." }, { status: 400 });
    table = "ticket_prices";
    row = {
      destination_id: item.destination_id,
      event_id: item.event_id || null,
      traveler_type: item.traveler_type,
      ticket_type: String(item.ticket_type).trim(),
      price: Number(item.price),
      valid_from: item.valid_from,
      valid_until: item.valid_until || null,
      is_active: true,
    };
  } else if (kind === "promotion") {
    if (
      !text(item.code, 3, 30) || !/^[A-Z0-9_-]+$/i.test(item.code)
      || !text(item.title, 3, 120)
      || !["fixed", "percentage"].includes(String(item.discount_type))
      || !positiveInteger(item.discount_value, 1)
      || (item.discount_type === "percentage" && Number(item.discount_value) > 100)
      || !validInstant(item.starts_at)
      || (item.ends_at && !validInstant(item.ends_at))
      || !positiveInteger(item.minimum_purchase ?? 0)
    ) return NextResponse.json({ error: "Data promosi tidak valid." }, { status: 400 });
    table = "promotions";
    row = {
      code: item.code.trim().toUpperCase(),
      title: item.title.trim(),
      discount_type: item.discount_type,
      discount_value: Number(item.discount_value),
      max_discount: positiveInteger(item.max_discount, 0) ? Number(item.max_discount) : null,
      minimum_purchase: Number(item.minimum_purchase || 0),
      max_redemptions: positiveInteger(item.max_redemptions, 1) ? Number(item.max_redemptions) : null,
      starts_at: item.starts_at,
      ends_at: item.ends_at || null,
      is_active: true,
    };
  } else if (kind === "rewards") {
    if (
      !positiveInteger(item.rupiah_per_point, 1)
      || !positiveInteger(item.points_per_thousand, 0)
      || !positiveInteger(item.points_per_visit, 0)
      || !positiveInteger(item.service_fee_per_ticket, 0)
    ) return NextResponse.json({ error: "Pengaturan poin dan biaya layanan tidak valid." }, { status: 400 });
    const result = await supabaseRest("reward_settings", {
      method: "PATCH",
      body: JSON.stringify({
        rupiah_per_point: Number(item.rupiah_per_point),
        points_per_thousand: Number(item.points_per_thousand),
        points_per_visit: Number(item.points_per_visit),
        service_fee_per_ticket: Number(item.service_fee_per_ticket),
        updated_at: new Date().toISOString(),
      }),
    }, "?singleton=eq.true");
    return NextResponse.json({ settings: Array.isArray(result) ? result[0] : result });
  } else {
    return NextResponse.json({ error: "Jenis data tidak dikenal." }, { status: 400 });
  }

  const result = await supabaseRest(table, { method: "POST", body: JSON.stringify(row) });
  return NextResponse.json({ item: Array.isArray(result) ? result[0] : result }, { status: 201 });
}

export async function PATCH(request: Request) {
  const access = await authorize();
  if (access.error) return access.error;

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!isObject(parsed) || !isObject(parsed.changes)) {
      return NextResponse.json({ error: "Data perubahan tidak valid." }, { status: 400 });
    }
    body = parsed;
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const kind = body.kind as CatalogKind;
  const id = typeof body.id === "string" ? body.id : "";
  const changes = body.changes as Record<string, unknown>;
  const fields: Record<string, string[]> = {
    destination: ["name", "district", "region", "category", "description", "photo_path", "photo_gallery", "photo_alt", "facilities", "opening_hours", "is_active"],
    event: ["title", "description", "event_type", "starts_at", "ends_at", "ticket_capacity", "status"],
    price: ["price", "valid_from", "valid_until", "is_active"],
    promotion: ["title", "discount_type", "discount_value", "max_discount", "minimum_purchase", "max_redemptions", "starts_at", "ends_at", "is_active"],
  };
  const tables: Record<string, string> = {
    destination: "destinations",
    event: "events",
    price: "ticket_prices",
    promotion: "promotions",
  };
  if (!tables[kind] || !id || !/^[a-z0-9-]+$/i.test(id)) {
    return NextResponse.json({ error: "Jenis data atau ID tidak valid." }, { status: 400 });
  }
  const allowed = fields[kind];
  const update = Object.fromEntries(Object.entries(changes).filter(([key]) => allowed.includes(key)));
  if (!Object.keys(update).length) return NextResponse.json({ error: "Tidak ada perubahan yang dapat disimpan." }, { status: 400 });
  if (kind === "price" && "price" in update && !positiveInteger(update.price)) {
    return NextResponse.json({ error: "Harga tiket tidak valid." }, { status: 400 });
  }
  if (kind === "event" && "status" in update && !["draft", "published", "cancelled"].includes(String(update.status))) {
    return NextResponse.json({ error: "Status acara tidak valid." }, { status: 400 });
  }
  if (kind === "destination" && "photo_gallery" in update && (
    !Array.isArray(update.photo_gallery)
    || update.photo_gallery.length > 10
    || update.photo_gallery.some((photo) => !text(photo, 2, 200) || !photo.startsWith("/"))
  )) {
    return NextResponse.json({ error: "Galeri harus berisi maksimal 10 path foto lokal." }, { status: 400 });
  }
  if (kind === "promotion" && "discount_value" in update && !positiveInteger(update.discount_value, 1)) {
    return NextResponse.json({ error: "Nilai promo tidak valid." }, { status: 400 });
  }
  if ("updated_at" in update) return NextResponse.json({ error: "Kolom pembaruan tidak dapat diubah." }, { status: 400 });
  update.updated_at = new Date().toISOString();

  const queryColumn = kind === "destination" ? "id" : "id";
  let wasPublished = false;
  if (kind === "event" && update.status === "published") {
    const current = await supabaseRest("events", { method: "GET" }, `?id=eq.${encodeURIComponent(id)}&select=status,title&limit=1`);
    const currentEvent = Array.isArray(current) ? current[0] : null;
    wasPublished = currentEvent?.status === "published";
  }

  const result = await supabaseRest(
    tables[kind],
    { method: "PATCH", body: JSON.stringify(update) },
    `?${queryColumn}=eq.${encodeURIComponent(id)}`,
  );
  const updated = Array.isArray(result) ? result[0] ?? null : result;
  if (!updated) return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
  if (kind === "event" && update.status === "published" && !wasPublished) {
    if (typeof updated.destination_id !== "string") {
      return NextResponse.json({ item: updated, notification: { sent: 0, failed: 1, error: "Destinasi acara tidak tersedia." } });
    }
    let notification: { sent: number; failed: number; error?: string };
    try {
      notification = await notifyWisManEvent(
        "Event wisata baru di Bali",
        "Jadwal acara terbaru telah dipublikasikan. Lihat detail dan tiketnya di SAGARA.",
        id,
        updated.destination_id,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Notifikasi event gagal dikirim.";
      console.error("Gagal mengirim notifikasi event WISMAN:", message);
      notification = { sent: 0, failed: 1, error: message };
    }
    return NextResponse.json({ item: updated, notification });
  }
  return NextResponse.json({ item: updated });
}
