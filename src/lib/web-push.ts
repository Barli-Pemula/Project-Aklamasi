import webPush, { type PushSubscription } from "web-push";
import { hasSupabaseServiceRole, supabaseRest } from "@/lib/supabase";

export function isWebPushConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    && process.env.VAPID_PRIVATE_KEY
    && process.env.VAPID_SUBJECT,
  );
}

function validSubscription(value: unknown): value is PushSubscription {
  if (typeof value !== "object" || value === null) return false;
  const subscription = value as Record<string, unknown>;
  if (typeof subscription.endpoint !== "string" || typeof subscription.keys !== "object" || subscription.keys === null) return false;
  const keys = subscription.keys as Record<string, unknown>;
  return typeof keys.p256dh === "string" && typeof keys.auth === "string";
}

export async function notifyWisManEvent(title: string, body: string, eventId: string, destinationId: string) {
  if (!hasSupabaseServiceRole()) throw new Error("Database notifikasi belum dikonfigurasi.");
  const rows = await supabaseRest(
    "push_subscriptions",
    { method: "GET" },
    "?traveler_type=eq.wisman&select=id,subscription&limit=5000",
  );
  const subscriptions = Array.isArray(rows) ? rows : [];
  if (!subscriptions.length) return { sent: 0, failed: 0 };
  if (!isWebPushConfigured()) throw new Error("VAPID belum dikonfigurasi untuk mengirim notifikasi WISMAN.");

  webPush.setVapidDetails(
    process.env.VAPID_SUBJECT!,
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
  const outcomes = await Promise.all(subscriptions.map(async (row) => {
    if (!validSubscription(row.subscription) || typeof row.id !== "string") return "failed";
    try {
      await webPush.sendNotification(row.subscription, JSON.stringify({
        title,
        body,
        url: `/visitor/booking?destination=${encodeURIComponent(destinationId)}&event=${encodeURIComponent(eventId)}`,
      }));
      return "sent";
    } catch (error) {
      const statusCode = typeof error === "object" && error !== null && "statusCode" in error
        ? Number(error.statusCode)
        : 0;
      if (statusCode === 404 || statusCode === 410) {
        await supabaseRest("push_subscriptions", { method: "DELETE" }, `?id=eq.${encodeURIComponent(row.id)}`);
      }
      return "failed";
    }
  }));
  return {
    sent: outcomes.filter((outcome) => outcome === "sent").length,
    failed: outcomes.filter((outcome) => outcome === "failed").length,
  };
}
