import Link from "next/link";
import { Empty } from "@/components/app/ui";
import { createClient } from "@/lib/supabase/server";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
export const metadata = { title: "Homes · Staff" };

export default async function HomesPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const supabase = await createClient();
  if (!supabase) return null;
  let query = supabase
    .from("homes")
    .select("id, address, stand_number, customer_name, customer_phone, member_until, estates(name)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (q) {
    const like = `%${q.replace(/[%_,()]/g, " ")}%`;
    query = query.or(
      `address.ilike.${like},customer_name.ilike.${like},customer_phone.ilike.${like},stand_number.ilike.${like},customer_email.ilike.${like}`,
    );
  }
  const { data } = await query;
  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="t-h2">Homes</h1>
          <p className="text-ink-muted">Every home that has bought something, with its record.</p>
        </div>
        <form className="flex gap-2">
          <label className="sr-only" htmlFor="q">
            Search homes
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Name, address, stand or phone"
            className="h-10 w-64 rounded-sm border border-line bg-surface px-3"
          />
          <button className="h-10 rounded-sm bg-night px-4 font-medium text-night-ink">
            Search
          </button>
        </form>
      </div>
      {(data ?? []).length === 0 ? (
        <Empty>No homes found.</Empty>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(data ?? []).map((h) => (
            <li key={h.id}>
              <Link
                href={`/staff/homes/${h.id}`}
                className="flex flex-col gap-1 rounded-lg border border-line bg-surface p-4 hover:border-ink/30"
              >
                <span className="font-semibold">{(h.customer_name as string) ?? "Customer"}</span>
                <span className="text-[15px]">
                  {(h.address as string) ?? "No address"}
                  {h.stand_number ? ` · Stand ${h.stand_number}` : ""}
                </span>
                <span className="text-sm text-ink-muted">
                  {(h.estates as unknown as { name: string } | null)?.name ?? "No estate"} ·{" "}
                  {h.member_until ? `Member until ${h.member_until}` : "Not a member"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
