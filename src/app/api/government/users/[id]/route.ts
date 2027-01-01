import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  if (session.role !== "pemerintah") return NextResponse.json({ error: "Manajemen pengguna hanya untuk Pemerintah." }, { status: 403 });
  if (!hasSupabaseServiceRole()) return NextResponse.json({ error: "Database pengguna belum dikonfigurasi." }, { status: 503 });

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "ID pengguna tidak valid." }, { status: 400 });
  let body: { status?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format perubahan tidak valid." }, { status: 400 });
  }
  if (!["active", "pending", "suspended"].includes(String(body.status))) {
    return NextResponse.json({ error: "Status pengguna tidak valid." }, { status: 400 });
  }
  if (id === session.id && body.status !== "active") {
    return NextResponse.json({ error: "Akun Pemerintah yang sedang digunakan tidak dapat dinonaktifkan." }, { status: 409 });
  }

  const result = await supabaseRest(
    "profiles",
    { method: "PATCH", body: JSON.stringify({ status: body.status, updated_at: new Date().toISOString() }) },
    `?id=eq.${encodeURIComponent(id)}&select=id,status`,
  );
  const updated = Array.isArray(result) ? result[0] : result;
  if (!updated) return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ user: updated });
}
