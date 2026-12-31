import { NextResponse } from "next/server";
import { encodeSession } from "@/lib/auth";
import { normalizeRole, type UserRole } from "@/lib/roles";
import { hasSessionSecret } from "@/lib/session-token";
import { hasSupabase, supabaseAuth, supabaseRest } from "@/lib/supabase";

export async function POST(request: Request) {
  if (!hasSessionSecret()) {
    return NextResponse.json({ error: "Registrasi belum tersedia: SAGARA_SESSION_SECRET belum dikonfigurasi di server." }, { status: 503 });
  }
  const body = await request.json();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const role = normalizeRole(String(body.role || "pengunjung")) as UserRole;

  if (!name || !email || password.length < 8) {
    return NextResponse.json({ error: "Nama, email, dan kata sandi minimal 8 karakter wajib diisi." }, { status: 400 });
  }

  if (!hasSupabase()) {
    if (role === "pengelola_komunitas" || role === "pemerintah") {
      return NextResponse.json({
        pending: true,
        message: "Pendaftaran diterima untuk verifikasi. Konfigurasi Supabase diperlukan untuk akun produksi.",
      }, { status: 201 });
    }
    const user = { id: `demo-${crypto.randomUUID()}`, email, name, role, verified: true };
    const response = NextResponse.json({ user });
    response.cookies.set("sagara_session", encodeSession(user), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  }

  try {
    const result = await supabaseAuth("/auth/v1/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, data: { name } }),
    });
    const userId = result.user?.id;
    if (!userId) return NextResponse.json({ error: "Registrasi tidak menghasilkan akun pengguna." }, { status: 400 });
    await supabaseRest("profiles", {
      method: "POST",
      body: JSON.stringify({
        id: userId,
        name,
        email,
        role,
        status: role === "pengunjung" ? "active" : "pending",
      }),
    });
    return NextResponse.json({
      pending: role === "pengelola_komunitas",
      message: role === "pengelola_komunitas"
        ? "Pendaftaran diterima. Akun menunggu persetujuan pengelola."
        : "Registrasi berhasil.",
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Registrasi gagal." }, { status: 400 });
  }
}
