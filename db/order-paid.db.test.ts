import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { actAs, IDS, inRollback, newClient } from "./helpers";

// SPEC.md section 9: the database half of the orders/paid webhook.
const client = newClient();

beforeAll(async () => {
  await client.connect();
});
afterAll(async () => {
  await client.end();
});

type Summary = {
  duplicate: boolean;
  home_id?: string;
  job_ids?: string[];
  membership_until?: string | null;
  extra_job_id?: string | null;
  attention?: string | null;
};

function order(overrides: Record<string, unknown> = {}) {
  return {
    order_id: "1001",
    order_name: "#1001",
    estate: "Midlands",
    customer: {
      shopify_id: "555",
      name: "New Resident",
      email: "new@example.test",
      phone: "+27 82 000 9999",
    },
    address: "14 Test Avenue, Midstream",
    services: [
      {
        line_item_id: "a",
        trade: "Plumbing",
        title: "Geyser valve replacement",
        price_cents: 145000,
      },
      { line_item_id: "b", trade: "Electrical", title: "Plug point repair", price_cents: 80000 },
    ],
    membership: false,
    extra: null,
    ...overrides,
  };
}

async function process(o: unknown): Promise<Summary> {
  const { rows } = await client.query<{ s: Summary }>(
    "select public.process_paid_order($1::jsonb) as s",
    [JSON.stringify(o)],
  );
  return rows[0]!.s;
}

const jobsFor = async (orderId: string) =>
  (
    await client.query<{
      id: string;
      home_id: string;
      estate_id: string | null;
      status: string;
      attention_reason: string | null;
      price_cents: number;
    }>(
      "select id, home_id, estate_id, status, attention_reason, price_cents from public.jobs where shopify_order_id = $1 order by price_cents desc",
      [orderId],
    )
  ).rows;

describe("process_paid_order", () => {
  it("creates two jobs for one new home from an order with two service lines", async () => {
    await inRollback(client, async () => {
      const s = await process(order());
      expect(s.duplicate).toBe(false);
      const jobs = await jobsFor("1001");
      expect(jobs).toHaveLength(2);
      expect(new Set(jobs.map((j) => j.home_id))).toEqual(new Set([s.home_id]));
      expect(
        jobs.every(
          (j) => j.status === "new" && j.estate_id === IDS.estate && j.attention_reason === null,
        ),
      ).toBe(true);
      expect(jobs.map((j) => j.price_cents)).toEqual([145000, 80000]);
      const events = await client.query(
        "select 1 from public.job_events where job_id = any($1::uuid[])",
        [jobs.map((j) => j.id)],
      );
      expect(events.rowCount).toBe(2);
    });
  });

  it("changes nothing when the same order arrives twice", async () => {
    await inRollback(client, async () => {
      await process(order({ membership: true }));
      const before = await client.query<{ member_until: string }>(
        "select member_until::text from public.homes where shopify_customer_id = '555'",
      );
      const again = await process(order({ membership: true }));
      expect(again.duplicate).toBe(true);
      expect(await jobsFor("1001")).toHaveLength(2);
      const homes = await client.query<{ member_until: string }>(
        "select member_until::text from public.homes where shopify_customer_id = '555'",
      );
      expect(homes.rows).toEqual(before.rows);
    });
  });

  it("uses the existing home for the same customer and address", async () => {
    await inRollback(client, async () => {
      const first = await process(order());
      const second = await process(
        order({ order_id: "1002", order_name: "#1002", services: [order().services[0]] }),
      );
      expect(second.home_id).toBe(first.home_id);
      const homes = await client.query(
        "select 1 from public.homes where shopify_customer_id = '555'",
      );
      expect(homes.rowCount).toBe(1);
    });
  });

  it("sets member_until one year ahead for a membership line", async () => {
    await inRollback(client, async () => {
      const s = await process(order({ services: [], membership: true }));
      const { rows } = await client.query<{ ok: boolean }>(
        "select member_until = current_date + interval '1 year' as ok from public.homes where id = $1",
        [s.home_id],
      );
      expect(rows[0]!.ok).toBe(true);
    });
  });

  it("creates the job and flags it for staff when the estate is missing", async () => {
    await inRollback(client, async () => {
      const s = await process(order({ estate: null, services: [order().services[0]] }));
      const jobs = await jobsFor("1001");
      expect(jobs).toHaveLength(1);
      expect(jobs[0]!.estate_id).toBeNull();
      expect(jobs[0]!.attention_reason).toBe("No estate on the order");
      expect(s.attention).toBe("No estate on the order");
    });
  });

  it("flags an estate name that does not exist", async () => {
    await inRollback(client, async () => {
      await process(order({ estate: "Nowhere", services: [order().services[0]] }));
      expect((await jobsFor("1001"))[0]!.attention_reason).toBe(
        'Unknown estate "Nowhere" on the order',
      );
    });
  });

  it("moves a job waiting for extra payment back to in progress and adds the amount", async () => {
    await inRollback(client, async () => {
      const { rows } = await client.query<{ ref: string; id: string }>(
        `insert into public.jobs (home_id, estate_id, trade, title, price_cents, status)
         values ($1, $2, 'Plumbing', 'Test', 100000, 'awaiting_extra_payment') returning ref, id`,
        [IDS.homeA, IDS.estate],
      );
      const job = rows[0]!;
      const s = await process(
        order({ order_id: "2001", services: [], extra: { job_ref: job.ref, amount_cents: 35000 } }),
      );
      expect(s.extra_job_id).toBe(job.id);
      const after = await client.query<{ status: string; price_cents: number }>(
        "select status, price_cents from public.jobs where id = $1",
        [job.id],
      );
      expect(after.rows[0]).toEqual({ status: "in_progress", price_cents: 135000 });
    });
  });

  it("can only be called by the service role", async () => {
    for (const role of [null, IDS.contractorAUser, IDS.staffUser]) {
      await inRollback(client, async () => {
        await actAs(client, role);
        await expect(process(order())).rejects.toThrow(/permission denied/);
      });
    }
  });
});
