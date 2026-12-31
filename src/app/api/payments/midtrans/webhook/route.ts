import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { mapMidtransStatus, verifyMidtransSignature } from "@/lib/midtrans";
import { hasSupabase, supabaseRest } from "@/lib/supabase";
import { getMemoryTransactionByOrder, saveMemoryTransaction } from "@/lib/transaction-store";

export async function POST(request: Request) {
  const body = await request.json();
  if (!verifyMidtransSignature(body)) {
    return NextResponse.json({ error: "Signature pembayaran tidak valid." }, { status: 401 });
  }

  const paymentStatus = mapMidtransStatus(body);
  const paidAt = paymentStatus === "berhasil" ? new Date().toISOString() : null;

  if (hasSupabase()) {
    const result = await supabaseRest("transactions", {
      method: "PATCH",
      body: JSON.stringify({
        payment_status: paymentStatus,
        gateway_status: body.transaction_status,
        payment_type: body.payment_type || null,
        fraud_status: body.fraud_status || null,
        paid_at: paidAt,
      }),
    }, `?order_id=eq.${encodeURIComponent(body.order_id)}`);
    const transaction = Array.isArray(result) ? result[0] : result;

    if (paymentStatus === "berhasil" && transaction?.id) {
      const existing = await supabaseRest("digital_tickets", { method: "GET" }, `?transaction_id=eq.${transaction.id}&select=id`);
      if (!Array.isArray(existing) || existing.length === 0) {
        const tickets = Array.from({ length: transaction.quantity }, () => ({
          transaction_id: transaction.id,
          ticket_code: `SGR-${crypto.randomBytes(5).toString("hex").toUpperCase()}`,
          status: "aktif",
        }));
        await supabaseRest("digital_tickets", {
          method: "POST",
          body: JSON.stringify(tickets),
        });
      }
    }
  } else {
    const transaction = getMemoryTransactionByOrder(body.order_id);
    if (!transaction) return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    transaction.payment_status = paymentStatus;
    transaction.gateway_status = body.transaction_status || null;
    transaction.payment_type = body.payment_type || null;
    transaction.paid_at = paidAt;
    if (paymentStatus === "berhasil" && !transaction.digital_tickets?.length) {
      transaction.digital_tickets = Array.from({ length: transaction.quantity }, () => ({
        id: crypto.randomUUID(),
        ticket_code: `SGR-${crypto.randomBytes(5).toString("hex").toUpperCase()}`,
        status: "aktif",
        used_at: null,
      }));
    }
    saveMemoryTransaction(transaction);
  }

  return NextResponse.json({ received: true, payment_status: paymentStatus });
}
