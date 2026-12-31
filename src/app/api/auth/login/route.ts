import { NextResponse } from "next/server";
import { encodeSession } from "@/lib/auth";
import { normalizeRole } from "@/lib/roles";
import { hasSessionSecret } from "@/lib/session-token";
import { hasSupabase, supabaseAuth, supabaseRest } from "@/lib/supabase";

export async function POST(request: Request) {
  if (!hasSessionSecret()) {
    return NextResponse.json({ error: "Login belum tersedia: SAGARA_SESSION_SECRET belum dikonfigurasi di server." }, { status: 503 });
  }
  const body = await request.json();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const role = normalizeRole(String(body.role || "pengunjung"));

  if (!email || !password) {
    return NextResponse.json({ error: "Email dan kata sandi wajib diisi." }, { status: 400 });
  }

  if (!hasSupabase()) {
    const user = { id: `demo-${email}`, email, name: email.split("@")[0], role, verified: role === "pengunjung" };
    if (role === "pengelola_komunitas" || role === "pemerintah") user.verified = false;
    const response = NextResponse.json({ user });
    response.cookies.set("sagara_session", encodeSession(user), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  }

  try {
    const result = await supabaseAuth("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    const userId = result.user?.id;
    if (!userId) return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 401 });
    const profiles = await supabaseRest("profiles", { method: "GET" }, `?id=eq.${userId}&select=id,name,email,role,status`);
    const profile = Array.isArray(profiles) ? profiles[0] : null;
    if (!profile) return NextResponse.json({ error: "Profil pengguna belum tersedia." }, { status: 403 });
    const profileRole = normalizeRole(profile.role);
    if (profileRole !== role) return NextResponse.json({ error: "Peran akun tidak sesuai dengan halaman login." }, { status: 403 });
    if ((profileRole === "pengelola_komunitas" || profileRole === "pemerintah") && profile.status !== "active") {
      return NextResponse.json({ error: "Akun masih menunggu persetujuan Pemerintah." }, { status: 403 });
    }
    const user = { id: userId, email, name: profile.name || email, role: profileRole, verified: profile.status === "active" };
    const response = NextResponse.json({ user });
    response.cookies.set("sagara_session", encodeSession(user), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Login gagal." }, { status: 401 });
  }
}
