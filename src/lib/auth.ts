import { cookies } from "next/headers";
import { normalizeRole, type UserRole } from "@/lib/roles";
import { signSessionPayload, verifySessionPayload } from "@/lib/session-token";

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
    if (!verifySessionPayload(envelope.payload, envelope.signature)) return null;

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
  const signature = signSessionPayload(payload);
  return Buffer.from(JSON.stringify({ payload, signature })).toString("base64url");
}
