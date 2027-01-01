import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  if (session.role !== "pengunjung") return NextResponse.json({ error: "Data poin hanya untuk Pengunjung." }, { status: 403 });
  if (!hasSupabaseServiceRole()) return NextResponse.json({ error: "Data poin membutuhkan koneksi database." }, { status: 503 });

  const [accountResult, ledgerResult, settingsResult] = await Promise.all([
    supabaseRest("reward_accounts", { method: "GET" }, `?user_id=eq.${encodeURIComponent(session.id)}&select=balance,reserved,updated_at&limit=1`),
    supabaseRest("reward_ledger", { method: "GET" }, `?user_id=eq.${encodeURIComponent(session.id)}&select=id,amount,entry_type,description,created_at&order=created_at.desc&limit=5000`),
    supabaseRest("reward_settings", { method: "GET" }, "?singleton=eq.true&select=rupiah_per_point,service_fee_per_ticket&limit=1"),
  ]);
  const account = Array.isArray(accountResult) ? accountResult[0] ?? null : null;
  const settings = Array.isArray(settingsResult) ? settingsResult[0] ?? null : null;
  const response = NextResponse.json({
    balance: Number(account?.balance || 0),
    reserved: Number(account?.reserved || 0),
    ledger: Array.isArray(ledgerResult) ? ledgerResult : [],
    lifetimePoints: Array.isArray(ledgerResult)
      ? ledgerResult.reduce((sum, entry) => sum + Math.max(0, Number(entry.amount) || 0), 0)
      : 0,
    settings: settings ? {
      rupiahPerPoint: Number(settings.rupiah_per_point),
      serviceFeePerTicket: Number(settings.service_fee_per_ticket),
    } : null,
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
