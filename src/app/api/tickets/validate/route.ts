import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabase, supabaseRest } from "@/lib/supabase";
import { getMemoryTransactions } from "@/lib/transaction-store";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  if (session.role !== "pengelola_komunitas") return NextResponse.json({ error: "Validasi hanya untuk Pengelola (Komunitas)." }, { status: 403 });

  const body = await request.json();
  const code = String(body.code || "").trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "Kode tiket wajib diisi." }, { status: 400 });

  if (hasSupabase()) {
    const tickets = await supabaseRest("digital_tickets", { method: "GET" }, `?ticket_code=eq.${encodeURIComponent(code)}&select=*`);
    const ticket = Array.isArray(tickets) ? tickets[0] : null;
    if (!ticket) return NextResponse.json({ error: "Tiket tidak ditemukan.", valid: false }, { status: 404 });
    if (ticket.status !== "aktif") return NextResponse.json({ error: `Tiket berstatus ${ticket.status}.`, valid: false, ticket }, { status: 409 });
    await supabaseRest("digital_tickets", {
      method: "PATCH",
      body: JSON.stringify({ status: "digunakan", used_at: new Date().toISOString(), validated_by: session.id }),
    }, `?ticket_code=eq.${encodeURIComponent(code)}`);
    return NextResponse.json({ valid: true, message: "Tiket valid dan berhasil dicatat digunakan.", ticket: { ...ticket, status: "digunakan" } });
  }

  for (const transaction of getMemoryTransactions()) {
    const ticket = transaction.digital_tickets?.find((item) => item.ticket_code === code);
    if (ticket) {
      if (ticket.status !== "aktif") return NextResponse.json({ error: `Tiket berstatus ${ticket.status}.`, valid: false }, { status: 409 });
      ticket.status = "digunakan";
      ticket.used_at = new Date().toISOString();
      return NextResponse.json({ valid: true, message: "Tiket valid dan berhasil dicatat digunakan.", ticket });
    }
  }
  return NextResponse.json({ error: "Tiket tidak ditemukan.", valid: false }, { status: 404 });
}
