import crypto from "node:crypto";
import { cookies } from "next/headers";
import { normalizeRole, type UserRole } from "@/lib/roles";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  verified: boolean;
};

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get("sagara_session")?.value;
  if (!session) return null;

  try {
    const envelope = JSON.parse(Buffer.from(session, "base64url").toString("utf8")) as {
      payload?: string;
      signature?: string;
    };
    if (!envelope.payload || !envelope.signature) return null;
    const secret = process.env.SAGARA_SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "sagara-demo-session");
    if (!secret) return null;
    const expected = crypto.createHmac("sha256", secret).update(envelope.payload).digest("hex");
    const provided = Buffer.from(envelope.signature, "hex");
    const expectedBuffer = Buffer.from(expected, "hex");
    if (provided.length !== expectedBuffer.length || !crypto.timingSafeEqual(provided, expectedBuffer)) return null;

    const decoded = JSON.parse(Buffer.from(envelope.payload, "base64url").toString("utf8")) as {
      id?: string;
      email?: string;
      name?: string;
      role?: string;
      verified?: boolean;
    };
    if (!decoded.id || !decoded.email || !decoded.role) return null;
    return {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name || decoded.email,
      role: normalizeRole(decoded.role),
      verified: decoded.verified ?? true,
    };
  } catch {
    return null;
  }
}

export function encodeSession(user: SessionUser): string {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  const secret = process.env.SAGARA_SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "sagara-demo-session");
  if (!secret) throw new Error("SAGARA_SESSION_SECRET belum dikonfigurasi.");
  const signature = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return Buffer.from(JSON.stringify({ payload, signature })).toString("base64url");
}
