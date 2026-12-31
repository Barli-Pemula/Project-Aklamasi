import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabase, supabaseRest } from "@/lib/supabase";
import { getMemoryTransactions } from "@/lib/transaction-store";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  if (session.role !== "pengunjung") return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

  if (hasSupabase()) {
    const transactions = await supabaseRest(
      "transactions",
      { method: "GET" },
      `?user_id=eq.${session.id}&select=*&order=created_at.desc`,
      false,
    );
    const tickets = await supabaseRest(
      "digital_tickets",
      { method: "GET" },
      `?select=*`,
      false,
    );
    const ticketList = Array.isArray(tickets) ? tickets : [];
    const enriched = (Array.isArray(transactions) ? transactions : []).map((transaction) => ({
      ...transaction,
      owner_name: session.name,
      owner_email: session.email,
      digital_tickets: ticketList.filter((ticket) => ticket.transaction_id === transaction.id),
    }));
    return NextResponse.json({ transactions: enriched });
  }

  return NextResponse.json({ transactions: getMemoryTransactions(session.id) });
}
