import { buildId } from "@/lib/build-id";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ build: buildId() }, { headers: { "Cache-Control": "no-store" } });
}
