import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";

function csvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  if (session.role !== "pemerintah") return NextResponse.json({ error: "Laporan hanya untuk Pemerintah." }, { status: 403 });
  if (!hasSupabaseServiceRole()) return NextResponse.json({ error: "Laporan membutuhkan koneksi database." }, { status: 503 });

  const url = new URL(request.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  if ((from && !datePattern.test(from)) || (to && !datePattern.test(to)) || (from && to && from > to)) {
    return NextResponse.json({ error: "Rentang tanggal laporan tidak valid." }, { status: 400 });
  }
  let query = "?payment_status=eq.berhasil&select=order_id,destination_name,visit_date,quantity,unit_price,service_fee,discount,points_used,total,traveler_type,payment_type,paid_at&order=visit_date.asc&limit=5000";
  if (from) query += `&visit_date=gte.${from}`;
  if (to) query += `&visit_date=lte.${to}`;
  const result = await supabaseRest("transactions", { method: "GET" }, query);
  const rows = Array.isArray(result) ? result : [];
  const header = [
    "Kode pesanan",
    "Destinasi",
    "Tanggal kunjungan",
    "Jumlah tiket",
    "Harga tiket",
    "Biaya layanan",
    "Diskon",
    "Poin digunakan",
    "Total pembayaran",
    "Kategori wisatawan",
    "Metode pembayaran",
    "Waktu pembayaran",
  ];
  const lines = [
    header,
    ...rows.map((row) => [
      row.order_id,
      row.destination_name,
      row.visit_date,
      row.quantity,
      row.unit_price,
      row.service_fee,
      row.discount,
      row.points_used,
      row.total,
      row.traveler_type,
      row.payment_type,
      row.paid_at,
    ]),
  ].map((line) => line.map(csvCell).join(","));

  return new Response(`\uFEFF${lines.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="laporan-kunjungan${from ? `-${from}` : ""}${to ? `-sampai-${to}` : ""}.csv"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
