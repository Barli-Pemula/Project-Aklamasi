import crypto from "node:crypto";

function sessionSecret() {
  return process.env.SAGARA_SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "sagara-demo-session");
}

export function hasSessionSecret() {
  return Boolean(sessionSecret());
}

export function signSessionPayload(payload: string) {
  const secret = sessionSecret();
  if (!secret) throw new Error("SAGARA_SESSION_SECRET belum dikonfigurasi.");
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function verifySessionPayload(payload: string, signature: string) {
  const secret = sessionSecret();
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest();
  const provided = Buffer.from(signature, "hex");
  return provided.length === expected.length && crypto.timingSafeEqual(provided, expected);
}
