import { buildRecommendations } from "@/lib/recommendation-engine";

export function GET() {
  return Response.json(
    {
      source: "Dataset demonstrasi SAGARA",
      dataType: "SIMULATED",
      recommendations: buildRecommendations(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
