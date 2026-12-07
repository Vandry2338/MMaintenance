import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { actAs, IDS, inRollback, newClient } from "./helpers";

// Proves SPEC.md rule 10: a contractor sees only their own company's work.
const client = newClient();

beforeAll(async () => {
  await client.connect();
});
afterAll(async () => {
  await client.end();
});

/** As the database owner: one job, event, photo and payout for each of contractor A and B. */
async function createWorkForBothContractors(): Promise<{ jobA: string; jobB: string }> {
  const job = async (contractorId: string, homeId: string) =>
    (
      await client.query<{ id: string }>(
        `insert into public.jobs (home_id, estate_id, trade, title, price_cents, status, contractor_id)
         values ($1, $2, 'Plumbing', 'Test job', 100000, 'signed_off', $3) returning id`,
        [homeId, IDS.estate, contractorId],
      )
    ).rows[0]!.id;
  const jobA = await job(IDS.contractorA, IDS.homeA);
  const jobB = await job(IDS.contractorB, IDS.homeB);
  for (const [jobId, contractorId] of [
    [jobA, IDS.contractorA],
    [jobB, IDS.contractorB],
  ] as const) {
    await client.query(
      `insert into public.payouts (job_id, contractor_id, job_price_cents, commission_cents, amount_cents)
       values ($1, $2, 100000, 14000, 86000)`,
      [jobId, contractorId],
    );
    await client.query(
      `insert into public.job_events (job_id, to_status, actor_type) values ($1, 'new', 'system')`,
      [jobId],
    );
    await client.query(
      `insert into public.job_photos (job_id, kind, path) values ($1, 'after', $2)`,
      [jobId, `jobs/${jobId}/after.jpg`],
    );
  }
  return { jobA, jobB };
}

async function selectIds(sql: string): Promise<string[]> {
  return (await client.query<{ id: string }>(sql)).rows.map((r) => r.id);
}

describe("Row Level Security", () => {
  it("contractor A cannot read contractor B's jobs, payouts or credentials", async () => {
    await inRollback(client, async () => {
      const { jobA, jobB } = await createWorkForBothContractors();
      await actAs(client, IDS.contractorAUser);

      expect(await selectIds("select id from public.jobs")).toEqual([jobA]);
      expect(await selectIds("select id from public.jobs where id = '" + jobB + "'")).toEqual([]);

      const payoutContractors = (
        await client.query<{ contractor_id: string }>("select contractor_id from public.payouts")
      ).rows.map((r) => r.contractor_id);
      expect(payoutContractors).toEqual([IDS.contractorA]);

      const credentialContractors = new Set(
        (
          await client.query<{ contractor_id: string }>(
            "select contractor_id from public.credentials",
          )
        ).rows.map((r) => r.contractor_id),
      );
      expect([...credentialContractors]).toEqual([IDS.contractorA]);
    });
  });

  it("contractor A sees only their own company, technicians, photos, events and homes", async () => {
    await inRollback(client, async () => {
      const { jobA } = await createWorkForBothContractors();
      await actAs(client, IDS.contractorAUser);

      expect(await selectIds("select id from public.contractors")).toEqual([IDS.contractorA]);
      const techContractors = (
        await client.query<{ contractor_id: string }>(
          "select contractor_id from public.technicians",
        )
      ).rows.map((r) => r.contractor_id);
      expect(new Set(techContractors)).toEqual(new Set([IDS.contractorA]));
      const photoJobs = (
        await client.query<{ job_id: string }>("select job_id from public.job_photos")
      ).rows.map((r) => r.job_id);
      expect(photoJobs).toEqual([jobA]);
      const eventJobs = (
        await client.query<{ job_id: string }>("select job_id from public.job_events")
      ).rows.map((r) => r.job_id);
      expect(eventJobs).toEqual([jobA]);
      expect(await selectIds("select id from public.homes")).toEqual([IDS.homeA]);
      const profiles = (
        await client.query<{ user_id: string }>("select user_id from public.profiles")
      ).rows.map((r) => r.user_id);
      expect(profiles).toEqual([IDS.contractorAUser]);
    });
  });

  it("a contractor cannot change jobs or payouts directly", async () => {
    await inRollback(client, async () => {
      const { jobA } = await createWorkForBothContractors();
      await actAs(client, IDS.contractorAUser);
      const update = await client.query(
        "update public.jobs set price_cents = 1 where id = $1 returning id",
        [jobA],
      );
      expect(update.rowCount).toBe(0);
      const payoutUpdate = await client.query(
        "update public.payouts set status = 'paid', paid_at = now() returning id",
      );
      expect(payoutUpdate.rowCount).toBe(0);
      await expect(
        client.query(
          `insert into public.credentials (contractor_id, type, reference, expires_on)
           values ($1, 'insurance', 'FAKE', current_date + 999)`,
          [IDS.contractorA],
        ),
      ).rejects.toThrow(/row-level security/);
    });
  });

  it("a contractor cannot make themselves staff", async () => {
    await inRollback(client, async () => {
      await actAs(client, IDS.contractorAUser);
      const result = await client.query(
        "update public.profiles set role = 'staff', contractor_id = null where user_id = $1 returning id",
        [IDS.contractorAUser],
      );
      expect(result.rowCount).toBe(0);
    });
  });

  it("staff can read every company's jobs and payouts", async () => {
    await inRollback(client, async () => {
      const { jobA, jobB } = await createWorkForBothContractors();
      await actAs(client, IDS.staffUser);
      expect(new Set(await selectIds("select id from public.jobs"))).toEqual(new Set([jobA, jobB]));
      expect((await client.query("select id from public.payouts")).rowCount).toBe(2);
    });
  });

  it("an anonymous visitor can read nothing", async () => {
    await inRollback(client, async () => {
      await createWorkForBothContractors();
      await actAs(client, null);
      for (const table of ["jobs", "homes", "payouts", "contractors", "credentials", "profiles"]) {
        // A failed statement aborts the transaction, so each attempt gets its own savepoint.
        await client.query("savepoint attempt");
        await expect(client.query(`select id from public.${table}`), table).rejects.toThrow(
          /permission denied/,
        );
        await client.query("rollback to savepoint attempt");
      }
    });
  });

  it("the helper functions are not callable by anonymous visitors", async () => {
    await inRollback(client, async () => {
      await actAs(client, null);
      await expect(client.query("select app_private.is_staff()")).rejects.toThrow(
        /permission denied/,
      );
    });
  });
});
