import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  if (session.role !== "pemerintah") return NextResponse.json({ error: "Akses hanya untuk Pemerintah." }, { status: 403 });
  if (!hasSupabaseServiceRole()) {
    return NextResponse.json({ error: "Dashboard operasional membutuhkan koneksi Supabase." }, { status: 503 });
  }

  const [transactionRows, destinations, events, prices, identities, profiles, promotions, rewardSettings, rewardAccounts] =
    await Promise.all([
      supabaseRest("transactions", { method: "GET" }, "?select=id,order_id,destination_id,destination_name,visit_date,quantity,unit_price,total,payment_status,traveler_type,ticket_type,event_id,service_fee,discount,points_used,payment_type,created_at,paid_at,user_id&order=created_at.desc&limit=1000"),
      supabaseRest("destinations", { method: "GET" }, "?select=id,name,district,region,category,description,photo_path,photo_gallery,opening_hours,rating,rating_count,is_active&order=name.asc"),
      supabaseRest("events", { method: "GET" }, "?select=id,destination_id,title,description,event_type,starts_at,ends_at,ticket_capacity,tickets_sold,tickets_reserved,status&order=starts_at.asc&limit=200"),
      supabaseRest("ticket_prices", { method: "GET" }, "?select=id,destination_id,event_id,traveler_type,ticket_type,price,valid_from,valid_until,is_active&order=valid_from.desc&limit=500"),
      supabaseRest("booking_identity", { method: "GET" }, "?select=id,transaction_id,traveler_type,review_status,document_path,created_at,review_note,reviewed_at&order=created_at.desc&limit=200"),
      supabaseRest("profiles", { method: "GET" }, "?select=id,name,email,role,status,created_at&order=created_at.desc&limit=500"),
      supabaseRest("promotions", { method: "GET" }, "?select=id,code,title,discount_type,discount_value,max_discount,minimum_purchase,max_redemptions,redemptions,starts_at,ends_at,is_active&order=created_at.desc&limit=200"),
      supabaseRest("reward_settings", { method: "GET" }, "?singleton=eq.true&select=rupiah_per_point,points_per_thousand,points_per_visit,service_fee_per_ticket&limit=1"),
      supabaseRest("reward_accounts", { method: "GET" }, "?select=user_id,balance,reserved,updated_at&order=balance.desc&limit=500"),
    ]);

  const transactions = Array.isArray(transactionRows) ? transactionRows : [];
  const paid = transactions.filter((item) => item.payment_status === "berhasil");
  const now = new Date();
  const visitMonths = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const matching = paid.filter((item) => String(item.visit_date).startsWith(month));
    return {
      month,
      label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date),
      visits: matching.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    };
  });
  const response = NextResponse.json({
    stats: {
      uniqueVisitors: new Set(paid.map((item) => item.user_id)).size,
      ticketsSold: paid.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
      ticketRevenue: paid.reduce((sum, item) => sum + Number(item.total || 0), 0),
      wisnus: paid.filter((item) => item.traveler_type === "wisnus").reduce((sum, item) => sum + Number(item.quantity || 0), 0),
      wisman: paid.filter((item) => item.traveler_type === "wisman").reduce((sum, item) => sum + Number(item.quantity || 0), 0),
      pendingPayments: transactions.filter((item) => item.payment_status === "menunggu").length,
      pendingIdentityReviews: Array.isArray(identities)
        ? identities.filter((item) => item.review_status === "pending").length
        : 0,
      activeUsers: Array.isArray(profiles) ? profiles.filter((item) => item.status === "active").length : 0,
    },
    visitMonths,
    transactions: transactions.map(({ user_id: _userId, ...transaction }) => transaction),
    destinations,
    events,
    prices,
    identities: Array.isArray(identities) ? identities.map((item) => ({
      id: item.id,
      transaction_id: item.transaction_id,
      traveler_type: item.traveler_type,
      review_status: item.review_status,
      has_document: Boolean(item.document_path),
      created_at: item.created_at,
      review_note: item.review_note,
      reviewed_at: item.reviewed_at,
    })) : [],
    profiles,
    promotions,
    rewardSettings: Array.isArray(rewardSettings) ? rewardSettings[0] ?? null : null,
    rewardAccounts,
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
