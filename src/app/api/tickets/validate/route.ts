import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabaseServiceRole, supabaseRpc } from "@/lib/supabase";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  if (session.role !== "pengelola_komunitas") {
    return NextResponse.json({ error: "Validasi hanya untuk Pengelola (Komunitas)." }, { status: 403 });
  }
  if (!hasSupabaseServiceRole()) {
    return NextResponse.json({ error: "Validasi tiket membutuhkan koneksi database." }, { status: 503 });
  }

  let body: { code?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format kode tiket tidak valid." }, { status: 400 });
  }
  const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
  if (!/^SGR-[A-F0-9]{10}$/.test(code)) {
    return NextResponse.json({ error: "Kode tiket tidak sesuai format." }, { status: 400 });
  }

  try {
    const result = await supabaseRpc("redeem_digital_ticket", {
      p_ticket_code: code,
      p_validator_id: session.id,
    });
    return NextResponse.json({
      valid: true,
      message: `Tiket valid untuk ${result.destination_name}.`,
      destination: result.destination_name,
      visitDate: result.visit_date,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message.includes("tidak ditemukan") ? 404 : 409;
    return NextResponse.json({
      valid: false,
      error: status === 404 ? "Tiket tidak ditemukan." : "Tiket tidak aktif atau identitas belum diverifikasi.",
    }, { status });
  }
}
