const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function hasSupabase() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function supabaseHeaders(service = false) {
  const key = service ? supabaseServiceKey : supabaseAnonKey;
  if (!supabaseUrl || !key) throw new Error("Konfigurasi Supabase belum lengkap.");
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

export async function supabaseAuth(path: string, init: RequestInit) {
  if (!supabaseUrl || !supabaseAnonKey) throw new Error("Konfigurasi Supabase belum lengkap.");
  const response = await fetch(`${supabaseUrl}${path}`, {
    ...init,
    headers: {
      apikey: supabaseAnonKey,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.msg || body.message || body.error_description || "Permintaan autentikasi ditolak.");
  }
  return body;
}

export async function supabaseRest(
  table: string,
  init: RequestInit,
  query = "",
  service = true,
) {
  if (!supabaseUrl) throw new Error("Konfigurasi Supabase belum lengkap.");
  const response = await fetch(`${supabaseUrl}/rest/v1/${table}${query}`, {
    ...init,
    headers: {
      ...supabaseHeaders(service),
      ...(init.headers || {}),
      Prefer: "return=representation",
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.message || body.details || "Permintaan database ditolak.");
  }
  return body;
}
