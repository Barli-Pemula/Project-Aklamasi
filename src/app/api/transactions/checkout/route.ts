import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { visitorDestinations } from "@/lib/destination-store";
import { isMidtransConfigured, midtransBaseUrl } from "@/lib/midtrans";
import { hasSupabase, supabaseRest } from "@/lib/supabase";
import { saveMemoryTransaction, type TransactionRecord } from "@/lib/transaction-store";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login sebagai Pengunjung." }, { status: 401 });
  if (session.role !== "pengunjung") return NextResponse.json({ error: "Fitur pembelian hanya untuk Pengunjung." }, { status: 403 });

  const body = await request.json();
  const destination = visitorDestinations.find((item) => item.id === body.destinationId);
  const quantity = Number(body.quantity);
  const visitDate = String(body.visitDate || "");
  if (!destination || !Number.isInteger(quantity) || quantity < 1 || quantity > 10 || !visitDate) {
    return NextResponse.json({ error: "Destinasi, tanggal kunjungan, dan jumlah tiket tidak valid." }, { status: 400 });
  }

  const orderId = `SGR-${Date.now()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const total = destination.ticketPrice * quantity;
  const now = new Date().toISOString();
  let snapRedirectUrl: string | null = null;
  let snapToken: string | null = null;

  if (isMidtransConfigured()) {
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    const response = await fetch(`${midtransBaseUrl()}/snap/v1/transactions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`,
      },
      body: JSON.stringify({
        transaction_details: { order_id: orderId, gross_amount: total },
        customer_details: { first_name: session.name, email: session.email },
        item_details: [{
          id: destination.id,
          price: destination.ticketPrice,
          quantity,
          name: destination.name.slice(0, 50),
        }],
        callbacks: {
          finish: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/visitor/transactions`,
        },
      }),
    });
    const snap = await response.json();
    if (!response.ok) return NextResponse.json({ error: snap.error_messages?.join(", ") || "Gagal membuat pembayaran." }, { status: 502 });
    snapToken = snap.token;
    snapRedirectUrl = snap.redirect_url;
  }

  const transaction: TransactionRecord = {
    id: crypto.randomUUID(),
    order_id: orderId,
    user_id: session.id,
    destination_id: destination.id,
    destination_name: destination.name,
    visit_date: visitDate,
    quantity,
    unit_price: destination.ticketPrice,
    total,
    payment_status: "menunggu",
    gateway_status: null,
    payment_type: null,
    snap_redirect_url: snapRedirectUrl,
    paid_at: null,
    expired_at: null,
    created_at: now,
  };

  if (hasSupabase()) {
    const inserted = await supabaseRest("transactions", {
      method: "POST",
      body: JSON.stringify({
        order_id: orderId,
        user_id: session.id,
        destination_id: destination.id,
        destination_name: destination.name,
        visit_date: visitDate,
        quantity,
        unit_price: destination.ticketPrice,
        total,
        payment_status: "menunggu",
        snap_token: snapToken,
        snap_redirect_url: snapRedirectUrl,
      }),
    }, "", true);
    const record = Array.isArray(inserted) ? inserted[0] : inserted;
    if (record?.id) transaction.id = record.id;
  } else {
    saveMemoryTransaction(transaction);
  }

  return NextResponse.json({
    transaction,
    redirectUrl: snapRedirectUrl,
    message: isMidtransConfigured()
      ? "Checkout berhasil dibuat. Selesaikan pembayaran melalui Midtrans."
      : "Transaksi demo menunggu pembayaran. Konfigurasi Midtrans diperlukan sebelum produksi.",
  }, { status: 201 });
}
