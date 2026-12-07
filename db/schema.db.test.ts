import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "pg";

// Runs against the local database (`npm run test:db`). DATABASE_URL defaults to local Supabase.
const client = new Client({
  connectionString:
    process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
});

const TABLES = [
  "estates",
  "homes",
  "contractors",
  "technicians",
  "profiles",
  "credentials",
  "jobs",
  "job_photos",
  "job_events",
  "payouts",
];

beforeAll(async () => {
  await client.connect();
});
afterAll(async () => {
  await client.end();
});

async function uniqueColumnSets(table: string): Promise<string[]> {
  const { rows } = await client.query<{ cols: string }>(
    `select string_agg(a.attname, ',' order by a.attname) as cols
       from pg_constraint c
       join pg_class t on t.oid = c.conrelid
       join pg_namespace n on n.oid = t.relnamespace
       join pg_attribute a on a.attrelid = t.oid and a.attnum = any (c.conkey)
      where n.nspname = 'public' and t.relname = $1 and c.contype = 'u'
      group by c.oid`,
    [table],
  );
  return rows.map((r) => r.cols);
}

describe("database schema", () => {
  it("has every table from SPEC.md section 4 with Row Level Security on", async () => {
    const { rows } = await client.query<{ relname: string; relrowsecurity: boolean }>(
      `select c.relname, c.relrowsecurity from pg_class c
         join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'r'`,
    );
    const byName = new Map(rows.map((r) => [r.relname, r.relrowsecurity]));
    for (const table of TABLES) {
      expect(byName.has(table), `table ${table}`).toBe(true);
      expect(byName.get(table), `RLS on ${table}`).toBe(true);
    }
  });

  it("has the unique constraints the spec requires", async () => {
    expect(await uniqueColumnSets("jobs")).toEqual(
      expect.arrayContaining(["ref", "customer_token", "shopify_line_item_id,shopify_order_id"]),
    );
    expect(await uniqueColumnSets("homes")).toContain("home_token");
    expect(await uniqueColumnSets("profiles")).toContain("user_id");
    expect(await uniqueColumnSets("payouts")).toContain("job_id");
  });

  it("refuses a second job for the same Shopify order line", async () => {
    await client.query("begin");
    try {
      const insert = `insert into public.jobs (home_id, estate_id, trade, title, price_cents, shopify_order_id, shopify_line_item_id)
        values ('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-000000000001', 'Plumbing', 'Test', 100, 'o1', 'l1')`;
      await client.query(insert);
      await expect(client.query(insert)).rejects.toThrow(/jobs_shopify_line_unique/);
    } finally {
      await client.query("rollback");
    }
  });

  it("gives new jobs an HC- reference and URL-safe tokens of 32 bytes", async () => {
    await client.query("begin");
    try {
      const { rows } = await client.query<{ ref: string; customer_token: string }>(
        `insert into public.jobs (home_id, estate_id, trade, title, price_cents)
         values ('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-000000000001', 'Plumbing', 'Test', 100)
         returning ref, customer_token`,
      );
      const row = rows[0]!;
      expect(row.ref).toMatch(/^HC-\d+$/);
      expect(row.customer_token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    } finally {
      await client.query("rollback");
    }
  });

  it("refuses a gate registration without a technician and estate", async () => {
    await expect(
      client.query(
        `insert into public.credentials (contractor_id, type, reference, expires_on)
         values ('00000000-0000-4000-8000-0000000000c1', 'gate_registration', 'X', current_date)`,
      ),
    ).rejects.toThrow(/credentials_owner_shape/);
  });

  it("loads the seed data", async () => {
    const count = async (sql: string) =>
      Number((await client.query<{ n: string }>(sql)).rows[0]!.n);
    expect(await count("select count(*) as n from public.estates where name = 'Midlands'")).toBe(1);
    expect(await count("select count(*) as n from public.contractors")).toBe(3);
    expect(await count("select count(*) as n from public.profiles")).toBe(4);
    expect(await count("select count(*) as n from public.homes")).toBe(2);
    expect(
      await count(
        "select count(*) as n from public.credentials where type = 'insurance' and expires_on < current_date",
      ),
    ).toBe(1);
    expect(
      await count(
        `select count(*) as n from public.technicians t where not exists (
           select 1 from public.credentials c where c.technician_id = t.id and c.type = 'gate_registration')`,
      ),
    ).toBe(1);
  });
});
