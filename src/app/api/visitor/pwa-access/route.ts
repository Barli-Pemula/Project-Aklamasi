import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";
import { isWebPushConfigured } from "@/lib/web-push";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ eligible: false }, { status: 401 });
  if (session.role !== "pengunjung" || !hasSupabaseServiceRole()) {
    return NextResponse.json({ eligible: false }, { status: 200, headers: { "Cache-Control": "private, no-store" } });
  }
  const result = await supabaseRest(
    "transactions",
    { method: "GET" },
    `?user_id=eq.${encodeURIComponent(session.id)}&traveler_type=eq.wisman&payment_status=eq.berhasil&select=id&limit=1`,
  );
  const response = NextResponse.json({
    eligible: Array.isArray(result) && result.length > 0,
    notificationsAvailable: isWebPushConfigured(),
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  if (session.role !== "pengunjung") return NextResponse.json({ error: "Notifikasi hanya tersedia untuk Pengunjung." }, { status: 403 });
  if (!hasSupabaseServiceRole()) return NextResponse.json({ error: "Database notifikasi belum dikonfigurasi." }, { status: 503 });
  if (!isWebPushConfigured()) return NextResponse.json({ error: "Konfigurasi notifikasi belum tersedia." }, { status: 503 });

  let subscription: unknown;
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || !("subscription" in body)) {
      return NextResponse.json({ error: "Data langganan notifikasi tidak valid." }, { status: 400 });
    }
    subscription = body.subscription;
  } catch {
    return NextResponse.json({ error: "Format data notifikasi tidak valid." }, { status: 400 });
  }

  if (
    typeof subscription !== "object"
    || subscription === null
    || !("endpoint" in subscription)
    || typeof subscription.endpoint !== "string"
    || !("keys" in subscription)
    || typeof subscription.keys !== "object"
    || subscription.keys === null
    || !("p256dh" in subscription.keys)
    || typeof subscription.keys.p256dh !== "string"
    || !("auth" in subscription.keys)
    || typeof subscription.keys.auth !== "string"
  ) {
    return NextResponse.json({ error: "Data langganan notifikasi tidak lengkap." }, { status: 400 });
  }
  let endpoint: URL;
  try {
    endpoint = new URL(subscription.endpoint);
  } catch {
    return NextResponse.json({ error: "Alamat layanan notifikasi tidak valid." }, { status: 400 });
  }
  const trustedPushHost = endpoint.hostname === "fcm.googleapis.com"
    || endpoint.hostname === "updates.push.services.mozilla.com"
    || endpoint.hostname.endsWith(".notify.windows.com")
    || endpoint.hostname.endsWith(".push.apple.com");
  if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password || !trustedPushHost) {
    return NextResponse.json({ error: "Alamat harus menggunakan layanan push tepercaya melalui HTTPS." }, { status: 400 });
  }

  const eligibility = await supabaseRest(
    "transactions",
    { method: "GET" },
    `?user_id=eq.${encodeURIComponent(session.id)}&traveler_type=eq.wisman&payment_status=eq.berhasil&select=id&limit=1`,
  );
  if (!Array.isArray(eligibility) || !eligibility.length) {
    return NextResponse.json({ error: "Notifikasi hanya tersedia bagi pemesan tiket WISMAN yang telah membayar." }, { status: 403 });
  }

  const endpointFilter = `?endpoint=eq.${encodeURIComponent(endpoint.href)}&select=id,user_id&limit=1`;
  const existing = await supabaseRest("push_subscriptions", { method: "GET" }, endpointFilter);
  const existingSubscription = Array.isArray(existing) ? existing[0] : null;
  const row = {
    user_id: session.id,
    traveler_type: "wisman",
    endpoint: endpoint.href,
    subscription,
  };
  if (existingSubscription && existingSubscription.user_id !== session.id) {
    return NextResponse.json({ error: "Perangkat ini sudah terhubung ke akun lain." }, { status: 409 });
  }
  if (existingSubscription) {
    await supabaseRest("push_subscriptions", {
      method: "PATCH",
      body: JSON.stringify(row),
    }, `?id=eq.${encodeURIComponent(existingSubscription.id)}`);
  } else {
    await supabaseRest("push_subscriptions", { method: "POST", body: JSON.stringify(row) });
  }
  const response = NextResponse.json({ subscribed: true });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
