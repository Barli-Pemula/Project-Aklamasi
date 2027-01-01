import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { encryptIdentity, hasIdentityEncryptionKey } from "@/lib/identity-crypto";
import { isMidtransConfigured, midtransBaseUrl } from "@/lib/midtrans";
import {
  hasSupabase,
  hasSupabaseServiceRole,
  supabaseRest,
  supabaseRpc,
  supabaseStorageDelete,
  supabaseStorageUpload,
} from "@/lib/supabase";

type TravelerType = "wisnus" | "wisman";
type PaymentMethod = "virtual_account" | "bank_transfer" | "qris" | "ewallet";

const paymentOptions: Record<PaymentMethod, string[]> = {
  virtual_account: ["bca_va", "bni_va", "bri_va", "permata_va", "other_va"],
  bank_transfer: ["echannel"],
  qris: ["qris"],
  ewallet: ["gopay", "shopeepay"],
};

function validDate(value: unknown): value is string {
  return typeof value === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
    && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
}

function todayInBali() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date());
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login untuk memesan tiket." }, { status: 401 });
  if (session.role !== "pengunjung") return NextResponse.json({ error: "Pemesanan tiket hanya tersedia untuk Pengunjung." }, { status: 403 });
  if (!hasSupabase() || !hasSupabaseServiceRole() || !/^[0-9a-f-]{36}$/i.test(session.id)) {
    return NextResponse.json({ error: "Pemesanan belum tersedia. Supabase database dan service role key harus dikonfigurasi." }, { status: 503 });
  }
  if (!hasIdentityEncryptionKey()) {
    return NextResponse.json({ error: "Pemesanan belum tersedia. Kunci enkripsi identitas belum dikonfigurasi." }, { status: 503 });
  }
  if (!isMidtransConfigured()) {
    return NextResponse.json({ error: "Pembayaran belum tersedia. Konfigurasikan Midtrans sebelum melakukan pemesanan." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  let identityDocument: File | null = null;
  try {
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const form = await request.formData();
      const parsed: unknown = JSON.parse(String(form.get("booking") || ""));
      if (!isRecord(parsed)) return NextResponse.json({ error: "Data pemesanan tidak valid." }, { status: 400 });
      body = parsed;
      const upload = form.get("identityDocument");
      if (upload instanceof File) identityDocument = upload;
      else if (upload !== null) return NextResponse.json({ error: "File identitas tidak valid." }, { status: 400 });
    } else {
      const parsed: unknown = await request.json();
      if (!isRecord(parsed)) return NextResponse.json({ error: "Data pemesanan tidak valid." }, { status: 400 });
      body = parsed;
    }
  } catch {
    return NextResponse.json({ error: "Format data pemesanan tidak valid." }, { status: 400 });
  }

  const destinationId = typeof body.destinationId === "string" ? body.destinationId.trim() : "";
  const visitDate = body.visitDate;
  const quantity = Number(body.quantity);
  const travelerType = body.travelerType;
  const ticketType = typeof body.ticketType === "string" ? body.ticketType : "regular";
  const eventId = typeof body.eventId === "string" && body.eventId ? body.eventId : null;
  const promoCode = typeof body.promoCode === "string" ? body.promoCode.trim().toUpperCase() : "";
  const pointsUsed = Number(body.pointsUsed || 0);
  const paymentMethod = body.paymentMethod;
  const identity = isRecord(body.identity) ? body.identity : {};

  if (
    !destinationId
    || !validDate(visitDate)
    || visitDate < todayInBali()
    || !Number.isInteger(quantity)
    || quantity < 1
    || quantity > 10
    || (travelerType !== "wisnus" && travelerType !== "wisman")
    || (ticketType !== "regular" && ticketType !== "event")
    || (ticketType === "regular" && eventId !== null)
    || !Number.isInteger(pointsUsed)
    || pointsUsed < 0
    || typeof paymentMethod !== "string"
    || !(paymentMethod in paymentOptions)
    || (eventId !== null && !/^[0-9a-f-]{36}$/i.test(eventId))
    || (ticketType === "event" && !eventId)
  ) {
    return NextResponse.json({ error: "Destinasi, tanggal, jumlah, kategori wisatawan, atau jenis tiket tidak valid." }, { status: 400 });
  }

  const fullName = typeof identity.fullName === "string" ? identity.fullName.trim() : "";
  const birthDate = identity.birthDate;
  const identityNumber = typeof identity.identityNumber === "string"
    ? identity.identityNumber.trim().toUpperCase()
    : "";

  if (
    fullName.length < 2
    || fullName.length > 120
    || !validDate(birthDate)
    || birthDate >= todayInBali()
  ) {
    return NextResponse.json({ error: "Nama lengkap dan tanggal lahir harus diisi dengan benar." }, { status: 400 });
  }

  let privateIdentity: Record<string, string>;
  if (travelerType === "wisnus") {
    if (!/^\d{16}$/.test(identityNumber)) {
      return NextResponse.json({ error: "NIK harus terdiri dari 16 angka." }, { status: 400 });
    }
    privateIdentity = { type: "KTP", number: identityNumber, fullName, birthDate: String(birthDate) };
  } else {
    const country = typeof identity.country === "string" ? identity.country.trim() : "";
    const passportExpiry = identity.passportExpiry;
    if (
      !/^[A-Z0-9]{5,20}$/.test(identityNumber)
      || country.length < 2
      || country.length > 80
      || !validDate(passportExpiry)
      || passportExpiry <= todayInBali()
    ) {
      return NextResponse.json({ error: "Nomor paspor, negara asal, atau masa berlaku paspor tidak valid." }, { status: 400 });
    }
    if (!identityDocument) {
      return NextResponse.json({ error: "Foto atau PDF halaman identitas paspor wajib disertakan." }, { status: 400 });
    }
    privateIdentity = {
      type: "Paspor",
      number: identityNumber,
      fullName,
      country,
      birthDate: String(birthDate),
      passportExpiry: String(passportExpiry),
    };
  }
  if (identityDocument) {
    const allowedTypes = new Set(["image/jpeg", "image/png", "application/pdf"]);
    if (!allowedTypes.has(identityDocument.type) || identityDocument.size < 1 || identityDocument.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Dokumen harus berupa JPG, PNG, atau PDF maksimal 5 MB." }, { status: 400 });
    }
  }

  const prices = await supabaseRest(
    "ticket_prices",
    { method: "GET" },
    `?destination_id=eq.${encodeURIComponent(destinationId)}&traveler_type=eq.${travelerType}&ticket_type=eq.${ticketType}&event_id=${eventId ? `eq.${eventId}` : "is.null"}&is_active=eq.true&valid_from=lte.${visitDate}&or=(valid_until.is.null,valid_until.gte.${visitDate})&select=price&order=valid_from.desc&limit=1`,
  );
  const ticketPrice = Array.isArray(prices) ? Number(prices[0]?.price) : NaN;
  if (!Number.isSafeInteger(ticketPrice) || ticketPrice < 0) {
    return NextResponse.json({ error: "Harga tiket untuk kategori dan tanggal tersebut belum tersedia." }, { status: 422 });
  }

  const settingsResult = await supabaseRest(
    "reward_settings",
    { method: "GET" },
    "?singleton=eq.true&select=rupiah_per_point,points_per_thousand,service_fee_per_ticket&limit=1",
  );
  const settings = Array.isArray(settingsResult) ? settingsResult[0] : null;
  if (!settings) {
    return NextResponse.json({ error: "Pengaturan harga dan poin belum tersedia. Hubungi pengelola sistem." }, { status: 503 });
  }
  const subtotal = ticketPrice * quantity;
  const serviceFee = Number(settings.service_fee_per_ticket) * quantity;
  if (!Number.isSafeInteger(subtotal) || !Number.isSafeInteger(serviceFee)) {
    return NextResponse.json({ error: "Nilai tiket tidak valid." }, { status: 422 });
  }

  let discount = 0;
  if (promoCode) {
    const promoResult = await supabaseRest(
      "promotions",
      { method: "GET" },
      `?code=eq.${encodeURIComponent(promoCode)}&is_active=eq.true&select=id,discount_type,discount_value,max_discount,minimum_purchase,max_redemptions,redemptions,starts_at,ends_at&limit=1`,
    );
    const promotion = Array.isArray(promoResult) ? promoResult[0] : null;
    const now = Date.now();
    if (
      !promotion
      || Date.parse(promotion.starts_at) > now
      || (promotion.ends_at && Date.parse(promotion.ends_at) <= now)
      || (promotion.max_redemptions !== null && Number(promotion.redemptions) >= Number(promotion.max_redemptions))
    ) {
      return NextResponse.json({ error: "Kode promo tidak valid atau sudah berakhir." }, { status: 422 });
    }
    if (subtotal < Number(promotion.minimum_purchase)) {
      return NextResponse.json({ error: "Jumlah belanja belum memenuhi minimum promo." }, { status: 422 });
    }
    discount = promotion.discount_type === "percentage"
      ? Math.floor(subtotal * Math.min(Number(promotion.discount_value), 100) / 100)
      : Math.min(Number(promotion.discount_value), subtotal);
    if (promotion.max_discount !== null) discount = Math.min(discount, Number(promotion.max_discount));
  }

  const accountResult = await supabaseRest(
    "reward_accounts",
    { method: "GET" },
    `?user_id=eq.${encodeURIComponent(session.id)}&select=balance,reserved&limit=1`,
  );
  const rewardAccount = Array.isArray(accountResult) ? accountResult[0] : null;
  const availablePoints = rewardAccount
    ? Math.max(0, Number(rewardAccount.balance) - Number(rewardAccount.reserved))
    : 0;
  const pointValue = Number(settings.rupiah_per_point);
  if (
    !Number.isSafeInteger(pointValue)
    || pointValue < 1
    || pointsUsed > availablePoints
    || pointsUsed * pointValue > subtotal + serviceFee - discount - 1
  ) {
    return NextResponse.json({ error: "Poin yang digunakan melebihi saldo tersedia atau nilai tiket." }, { status: 422 });
  }

  const total = subtotal + serviceFee - discount - pointsUsed * pointValue;
  if (!Number.isSafeInteger(total) || total < 1) {
    return NextResponse.json({ error: "Total pembayaran tidak valid." }, { status: 422 });
  }

  const destinationResult = await supabaseRest(
    "destinations",
    { method: "GET" },
    `?id=eq.${encodeURIComponent(destinationId)}&is_active=eq.true&select=id,name&limit=1`,
  );
  const destination = Array.isArray(destinationResult) ? destinationResult[0] : null;
  if (!destination) return NextResponse.json({ error: "Destinasi tidak tersedia." }, { status: 404 });

  const orderId = `SGR-${Date.now()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  let snap: { token?: string; redirect_url?: string; error_messages?: string[] };
  try {
    const response = await fetch(`${midtransBaseUrl()}/snap/v1/transactions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`,
      },
      body: JSON.stringify({
        transaction_details: { order_id: orderId, gross_amount: total },
        customer_details: { first_name: session.name, email: session.email },
        enabled_payments: paymentOptions[paymentMethod as PaymentMethod],
        callbacks: {
          finish: `${process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin}/visitor/events#my-tickets`,
        },
      }),
      cache: "no-store",
    });
    snap = await response.json();
    if (!response.ok || !snap.token || !snap.redirect_url) {
      return NextResponse.json({
        error: snap.error_messages?.join(", ") || "Midtrans tidak dapat membuat sesi pembayaran.",
      }, { status: 502 });
    }
  } catch {
    return NextResponse.json({ error: "Tidak dapat terhubung ke Midtrans. Silakan coba lagi." }, { status: 502 });
  }

  const encryptedIdentity = encryptIdentity(privateIdentity);
  const extension = identityDocument?.type === "image/jpeg"
    ? "jpg"
    : identityDocument?.type === "image/png"
      ? "png"
      : identityDocument
        ? "pdf"
        : null;
  const documentPath = identityDocument
    ? `${session.id}/${orderId}/${crypto.randomUUID()}.${extension}`
    : null;

  try {
    if (identityDocument && documentPath) {
      await supabaseStorageUpload("identity-documents", documentPath, identityDocument);
    }
    const transaction = await supabaseRpc("create_tourism_booking", {
      p_order_id: orderId,
      p_user_id: session.id,
      p_destination_id: destination.id,
      p_visit_date: visitDate,
      p_quantity: quantity,
      p_traveler_type: travelerType as TravelerType,
      p_ticket_type: ticketType,
      p_event_id: eventId,
      p_promo_code: promoCode || null,
      p_points_used: pointsUsed,
      p_encrypted_identity: encryptedIdentity,
      p_document_path: documentPath,
      p_snap_token: snap.token,
      p_snap_redirect_url: snap.redirect_url,
    });

    return NextResponse.json({
      transaction: {
        id: transaction.id,
        order_id: transaction.order_id,
        payment_status: transaction.payment_status,
        destination_name: transaction.destination_name,
        visit_date: transaction.visit_date,
        quantity: transaction.quantity,
        unit_price: transaction.unit_price,
        subtotal,
        service_fee: serviceFee,
        discount,
        points_used: pointsUsed,
        total: Number(transaction.total),
      },
      redirectUrl: snap.redirect_url,
      message: "Data pemesanan tersimpan. Selesaikan pembayaran melalui Midtrans.",
    }, { status: 201 });
  } catch {
    if (documentPath) await supabaseStorageDelete("identity-documents", documentPath);
    return NextResponse.json({ error: "Pemesanan tidak dapat disimpan ke database. Tidak ada pembayaran yang dikonfirmasi." }, { status: 503 });
  }
}
