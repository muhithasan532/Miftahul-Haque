import { db } from "@/db";
import { sql } from "drizzle-orm";
import { storageMode } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, storage: storageMode() });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
