import type { MetadataRoute } from "next";
import { getSession } from "@/lib/auth";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const session = await getSession();
  let wismanTicketHolder = false;
  if (session?.role === "pengunjung" && hasSupabaseServiceRole()) {
    const transactions = await supabaseRest(
      "transactions",
      { method: "GET" },
      `?user_id=eq.${encodeURIComponent(session.id)}&traveler_type=eq.wisman&payment_status=eq.berhasil&select=id&limit=1`,
    );
    wismanTicketHolder = Array.isArray(transactions) && transactions.length > 0;
  }
  return {
    name: "SAGARA - Pariwisata Bali",
    short_name: "SAGARA",
    description: "Eksplorasi destinasi, komunitas, dan pembelian tiket wisata Bali.",
    id: "/visitor",
    start_url: wismanTicketHolder ? "/visitor/transactions" : "/login",
    scope: wismanTicketHolder ? "/visitor/" : "/login",
    display: wismanTicketHolder ? "standalone" : "browser",
    background_color: "#f7f6f0",
    theme_color: "#214a3b",
    icons: [
      { src: "/sagara-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
