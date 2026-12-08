import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { autoSignOff } from "@/lib/jobs/service";
import { createAdminClient } from "@/lib/supabase/admin";

/** Rule 9, called hourly by the scheduler with the CRON_SECRET header (TASKS.md H7). */
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const given =
    req.headers.get("x-cron-secret") ??
    req.headers.get("authorization")?.replace(/^Bearer /, "") ??
    "";
  const ok =
    Boolean(secret) &&
    given.length === secret!.length &&
    timingSafeEqual(Buffer.from(given), Buffer.from(secret!));
  if (!ok) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const result = await autoSignOff(createAdminClient());
  return NextResponse.json(result);
}
