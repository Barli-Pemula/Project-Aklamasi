import QRCode from "qrcode";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login untuk membuka tiket." }, { status: 401 });
  if (!["pengunjung", "pengelola_komunitas", "pemerintah"].includes(session.role)) {
    return NextResponse.json({ error: "Akses tiket ditolak." }, { status: 403 });
  }
  if (!hasSupabaseServiceRole()) {
    return NextResponse.json({ error: "Tiket digital membutuhkan koneksi database." }, { status: 503 });
  }

  const ticketResult = await supabaseRest(
    "digital_tickets",
    { method: "GET" },
    `?ticket_code=eq.${encodeURIComponent(code.toUpperCase())}&select=id,ticket_code,transaction_id,status&limit=1`,
  );
  const ticket = Array.isArray(ticketResult) ? ticketResult[0] : null;
  if (!ticket) return NextResponse.json({ error: "Tiket tidak ditemukan." }, { status: 404 });

  const transactionResult = await supabaseRest(
    "transactions",
    { method: "GET" },
    `?id=eq.${encodeURIComponent(ticket.transaction_id)}&select=id,user_id,payment_status&limit=1`,
  );
  const transaction = Array.isArray(transactionResult) ? transactionResult[0] : null;
  if (!transaction || transaction.payment_status !== "berhasil") {
    return NextResponse.json({ error: "Pembayaran tiket belum berhasil." }, { status: 409 });
  }
  if (session.role === "pengunjung" && transaction.user_id !== session.id) {
    return NextResponse.json({ error: "Tiket bukan milik akun ini." }, { status: 403 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const png = await QRCode.toBuffer(`${baseUrl}/pengelola/validate?code=${encodeURIComponent(code)}`, {
    width: 320,
    margin: 2,
  });
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
