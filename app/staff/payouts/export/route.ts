import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { payoutsCsv } from "@/lib/jobs/rules";
import { getViewer, createClient } from "@/lib/supabase/server";

/** CSV of the selected due payments, one row per contractor, for the bank batch (T16). */
export async function POST(req: NextRequest) {
  const viewer = await getViewer();
  if (!viewer || viewer.role !== "staff") return new NextResponse("Forbidden", { status: 403 });
  const form = await req.formData();
  const ids = form
    .getAll("payout")
    .map(String)
    .filter((x) => z.string().uuid().safeParse(x).success);
  const supabase = await createClient();
  if (!supabase || !ids.length)
    return new NextResponse("Select at least one payment", { status: 400 });
  const { data } = await supabase
    .from("payouts")
    .select(
      "amount_cents, contractor_id, contractors(company_name, bank_name, bank_account, bank_branch), jobs(ref)",
    )
    .in("id", ids);
  const grouped = new Map<string, Parameters<typeof payoutsCsv>[0][number]>();
  for (const r of data ?? []) {
    const c = r.contractors as unknown as {
      company_name: string;
      bank_name: string | null;
      bank_account: string | null;
      bank_branch: string | null;
    };
    const j = r.jobs as unknown as { ref: string };
    const g = grouped.get(r.contractor_id as string) ?? {
      company: c.company_name,
      bank_name: c.bank_name,
      bank_account: c.bank_account,
      bank_branch: c.bank_branch,
      amount_cents: 0,
      refs: [],
    };
    g.amount_cents += r.amount_cents as number;
    g.refs.push(j.ref);
    grouped.set(r.contractor_id as string, g);
  }
  return new NextResponse(payoutsCsv(Array.from(grouped.values())), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="payments-owed-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
