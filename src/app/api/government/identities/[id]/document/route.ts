import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabaseServiceRole, supabaseRest, supabaseStorageRead } from "@/lib/supabase";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  if (session.role !== "pemerintah") {
    return NextResponse.json({ error: "Dokumen identitas hanya untuk Pemerintah." }, { status: 403 });
  }
  if (!hasSupabaseServiceRole()) {
    return NextResponse.json({ error: "Penyimpanan dokumen belum dikonfigurasi." }, { status: 503 });
  }
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "ID dokumen tidak valid." }, { status: 400 });

  const rows = await supabaseRest(
    "booking_identity",
    { method: "GET" },
    `?id=eq.${encodeURIComponent(id)}&select=document_path,traveler_type&limit=1`,
  );
  const record = Array.isArray(rows) ? rows[0] : null;
  if (!record?.document_path) return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });

  const storedDocument = await supabaseStorageRead("identity-documents", record.document_path);
  return new Response(storedDocument.body, {
    headers: {
      "Content-Type": storedDocument.headers.get("Content-Type") || "application/octet-stream",
      "Content-Disposition": `attachment; filename="dokumen-identitas-${record.traveler_type}"`,
      "Cache-Control": "private, no-store",
      "Pragma": "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
