import { verifySessionPayload } from "@/lib/session-token";
import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get("sagara_session")?.value;

  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const envelope = JSON.parse(Buffer.from(sessionCookie, "base64url").toString("utf8")) as {
      payload?: string;
      signature?: string;
    };
    if (!envelope.payload || !envelope.signature || !verifySessionPayload(envelope.payload, envelope.signature)) {
      throw new Error("Invalid session");
    }
    const session = JSON.parse(Buffer.from(envelope.payload, "base64url").toString("utf8")) as {
      role?: string;
    };
    if (pathname.startsWith("/dashboard") && session.role !== "pemerintah") {
      const destination = session.role === "pengelola_komunitas" ? "/pengelola" : "/visitor";
      return NextResponse.redirect(new URL(destination, request.url));
    }
    if (pathname.startsWith("/pengelola") && session.role !== "pengelola_komunitas") {
      const destination = session.role === "pemerintah" ? "/dashboard" : "/visitor";
      return NextResponse.redirect(new URL(destination, request.url));
    }
    if (pathname.startsWith("/visitor") && session.role !== "pengunjung") {
      const destination = session.role === "pemerintah" ? "/dashboard" : "/pengelola";
      return NextResponse.redirect(new URL(destination, request.url));
    }
  } catch {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/visitor/:path*", "/pengelola/:path*", "/dashboard/:path*"],
};
