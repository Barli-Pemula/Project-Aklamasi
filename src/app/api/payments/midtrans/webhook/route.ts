import { NextResponse } from "next/server";
import { mapMidtransStatus, verifyMidtransSignature } from "@/lib/midtrans";
import { hasSupabaseServiceRole, supabaseRpc } from "@/lib/supabase";

type MidtransNotification = {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
  transaction_status?: string;
  fraud_status?: string;
  payment_type?: string;
};

export async function POST(request: Request) {
  let body: MidtransNotification;
  try {
    body = await request.json() as MidtransNotification;
  } catch {
    return NextResponse.json({ error: "Format notifikasi pembayaran tidak valid." }, { status: 400 });
  }

  if (!verifyMidtransSignature(body)) {
    return NextResponse.json({ error: "Signature pembayaran tidak valid." }, { status: 401 });
  }
  if (!hasSupabaseServiceRole()) {
    return NextResponse.json({ error: "Database pembayaran belum dikonfigurasi." }, { status: 503 });
  }
  const grossAmount = Number(body.gross_amount);
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    return NextResponse.json({ error: "Nominal pembayaran tidak valid." }, { status: 400 });
  }

  const paymentStatus = mapMidtransStatus(body);
  await supabaseRpc("finalize_tourism_payment", {
    p_order_id: body.order_id,
    p_gross_amount: grossAmount,
    p_payment_status: paymentStatus,
    p_gateway_status: body.transaction_status || "unknown",
    p_payment_type: body.payment_type || null,
    p_fraud_status: body.fraud_status || null,
  });

  return NextResponse.json({ received: true, payment_status: paymentStatus });
}
