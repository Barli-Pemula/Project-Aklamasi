import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { decryptIdentity, hasIdentityEncryptionKey } from "@/lib/identity-crypto";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";

async function getIdentityAccess(id: string) {
  const session = await getSession();
  if (!session) return { error: NextResponse.json({ error: "Silakan login." }, { status: 401 }) };
  if (session.role !== "pemerintah") {
    return { error: NextResponse.json({ error: "Verifikasi identitas hanya untuk Pemerintah." }, { status: 403 }) };
  }
  if (!hasSupabaseServiceRole() || !hasIdentityEncryptionKey()) {
    return { error: NextResponse.json({ error: "Database atau kunci enkripsi identitas belum tersedia." }, { status: 503 }) };
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return { error: NextResponse.json({ error: "ID verifikasi tidak valid." }, { status: 400 }) };
  }
  const rows = await supabaseRest(
    "booking_identity",
    { method: "GET" },
    `?id=eq.${encodeURIComponent(id)}&select=id,transaction_id,traveler_type,encrypted_payload,document_path,review_status,review_note,created_at,reviewed_at&limit=1`,
  );
  const identity = Array.isArray(rows) ? rows[0] : null;
  if (!identity) return { error: NextResponse.json({ error: "Data verifikasi tidak ditemukan." }, { status: 404 }) };
  return { session, identity };
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const access = await getIdentityAccess(id);
  if (access.error) return access.error;

  const privateData = decryptIdentity(access.identity.encrypted_payload);
  const response = NextResponse.json({
    identity: {
      id: access.identity.id,
      transaction_id: access.identity.transaction_id,
      traveler_type: access.identity.traveler_type,
      full_name: privateData.fullName,
      identity_type: privateData.type,
      identity_number: privateData.number,
      birth_date: privateData.birthDate,
      country: privateData.country ?? null,
      passport_expiry: privateData.passportExpiry ?? null,
      has_document: Boolean(access.identity.document_path),
      review_status: access.identity.review_status,
      review_note: access.identity.review_note,
      created_at: access.identity.created_at,
    },
  });
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Pragma", "no-cache");
  return response;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const access = await getIdentityAccess(id);
  if (access.error) return access.error;

  let body: { status?: unknown; note?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format verifikasi tidak valid." }, { status: 400 });
  }
  const status = body.status;
  const note = typeof body.note === "string" ? body.note.trim() : "";
  if (status !== "verified" && status !== "rejected") {
    return NextResponse.json({ error: "Pilih status verifikasi yang valid." }, { status: 400 });
  }
  if (status === "verified" && access.identity.traveler_type === "wisman" && !access.identity.document_path) {
    return NextResponse.json({ error: "Dokumen identitas harus tersedia sebelum data dinyatakan terverifikasi." }, { status: 422 });
  }
  if (status === "rejected" && note.length < 5) {
    return NextResponse.json({ error: "Tuliskan alasan penolakan minimal 5 karakter." }, { status: 400 });
  }
  if (note.length > 500) return NextResponse.json({ error: "Catatan maksimal 500 karakter." }, { status: 400 });

  await supabaseRest(
    "booking_identity",
    {
      method: "PATCH",
      body: JSON.stringify({
        review_status: status,
        review_note: note || null,
        reviewed_by: access.session.id,
        reviewed_at: new Date().toISOString(),
      }),
    },
    `?id=eq.${encodeURIComponent(id)}`,
  );
  return NextResponse.json({ updated: true, review_status: status });
}
