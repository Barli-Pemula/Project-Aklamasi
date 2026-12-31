import QRCode from "qrcode";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const png = await QRCode.toBuffer(`${baseUrl}/pengelola/validate?code=${encodeURIComponent(code)}`, {
    width: 320,
    margin: 2,
  });
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
