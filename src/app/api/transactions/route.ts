import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  if (session.role !== "pengunjung") return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  if (!hasSupabaseServiceRole()) {
    return NextResponse.json({ error: "Riwayat transaksi membutuhkan koneksi database." }, { status: 503 });
  }

  const transactionResult = await supabaseRest(
    "transactions",
    { method: "GET" },
    `?user_id=eq.${encodeURIComponent(session.id)}&select=id,order_id,destination_id,destination_name,visit_date,quantity,unit_price,total,payment_status,payment_type,snap_redirect_url,paid_at,created_at,traveler_type,ticket_type,event_id,service_fee,discount,points_used&order=created_at.desc&limit=100`,
  );
  const transactions = Array.isArray(transactionResult) ? transactionResult : [];
  const ids = transactions.map((transaction) => transaction.id).filter((id): id is string => typeof id === "string");
  const ticketResult = ids.length
    ? await supabaseRest(
      "digital_tickets",
      { method: "GET" },
      `?transaction_id=in.(${ids.join(",")})&select=id,transaction_id,ticket_code,status,used_at`,
    )
    : [];
  const ticketList = Array.isArray(ticketResult) ? ticketResult : [];
  const response = NextResponse.json({
    transactions: transactions.map((transaction) => ({
      ...transaction,
      digital_tickets: ticketList.filter((ticket) => ticket.transaction_id === transaction.id),
    })),
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
