import crypto from "node:crypto";

export type MidtransStatus =
  | "menunggu"
  | "berhasil"
  | "kedaluwarsa"
  | "gagal";

export function isMidtransConfigured() {
  return Boolean(process.env.MIDTRANS_SERVER_KEY);
}

export function midtransBaseUrl() {
  return process.env.MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com"
    : "https://app.sandbox.midtrans.com";
}

export function verifyMidtransSignature(body: {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
}) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (
    !serverKey
    || !body.order_id
    || !body.status_code
    || !body.gross_amount
    || !body.signature_key
    || !/^[0-9a-f]{128}$/i.test(body.signature_key)
  ) return false;
  const input = `${body.order_id}${body.status_code}${body.gross_amount}${serverKey}`;
  const expected = crypto.createHash("sha512").update(input).digest();
  const supplied = Buffer.from(body.signature_key, "hex");
  return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
}

export function mapMidtransStatus(body: {
  transaction_status?: string;
  fraud_status?: string;
}): MidtransStatus {
  const status = body.transaction_status;
  if (status === "settlement" || status === "capture") {
    if (body.fraud_status && body.fraud_status !== "accept") return "gagal";
    return "berhasil";
  }
  if (status === "expire" || status === "deny" || status === "cancel") {
    return status === "expire" ? "kedaluwarsa" : "gagal";
  }
  return "menunggu";
}
