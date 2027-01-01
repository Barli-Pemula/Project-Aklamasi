const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function hasSupabase() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function hasSupabaseServiceRole() {
  return Boolean(supabaseUrl && supabaseServiceKey);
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

export async function supabaseRpc(functionName: string, body: Record<string, unknown>) {
  if (!supabaseUrl) throw new Error("Konfigurasi Supabase belum lengkap.");
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${encodeURIComponent(functionName)}`, {
    method: "POST",
    headers: supabaseHeaders(true),
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || "Operasi database ditolak.");
  return result;
}

export async function supabaseStorageUpload(bucket: string, objectPath: string, file: File) {
  if (!supabaseUrl) throw new Error("Konfigurasi Supabase belum lengkap.");
  const path = objectPath.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(`${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${path}`, {
    method: "POST",
    headers: {
      ...supabaseHeaders(true),
      "Content-Type": file.type,
      "x-upsert": "false",
    },
    body: file,
    cache: "no-store",
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || "Dokumen identitas gagal disimpan.");
  }
}

export async function supabaseStorageDelete(bucket: string, objectPath: string) {
  if (!supabaseUrl) throw new Error("Konfigurasi Supabase belum lengkap.");
  const response = await fetch(`${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}`, {
    method: "DELETE",
    headers: supabaseHeaders(true),
    body: JSON.stringify({ prefixes: [objectPath] }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Dokumen identitas gagal dihapus dari penyimpanan.");
}

export async function supabaseStorageRead(bucket: string, objectPath: string) {
  if (!supabaseUrl) throw new Error("Konfigurasi Supabase belum lengkap.");
  const path = objectPath.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(`${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${path}`, {
    headers: supabaseHeaders(true),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Dokumen identitas tidak tersedia.");
  return response;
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
