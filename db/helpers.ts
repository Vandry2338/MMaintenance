import { Client } from "pg";

export const IDS = {
  estate: "00000000-0000-4000-8000-000000000001",
  contractorA: "00000000-0000-4000-8000-0000000000c1",
  contractorB: "00000000-0000-4000-8000-0000000000c2",
  homeA: "00000000-0000-4000-8000-0000000000b1",
  homeB: "00000000-0000-4000-8000-0000000000b2",
  staffUser: "00000000-0000-4000-8000-0000000000e0",
  contractorAUser: "00000000-0000-4000-8000-0000000000e1",
  contractorBUser: "00000000-0000-4000-8000-0000000000e2",
} as const;

export function newClient(): Client {
  return new Client({
    connectionString:
      process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
  });
}

/** Switch the current transaction to the API role a signed-in user (or an anonymous visitor) gets. */
export async function actAs(client: Client, userId: string | null): Promise<void> {
  if (userId === null) {
    await client.query("set local role anon");
    return;
  }
  await client.query("set local role authenticated");
  await client.query("select set_config('request.jwt.claim.sub', $1, true)", [userId]);
  await client.query("select set_config('request.jwt.claims', $1, true)", [
    JSON.stringify({ sub: userId, role: "authenticated" }),
  ]);
}

/** Runs fn inside a transaction that is always rolled back, so tests leave no data behind. */
export async function inRollback(client: Client, fn: () => Promise<void>): Promise<void> {
  await client.query("begin");
  try {
    await fn();
  } finally {
    await client.query("rollback");
  }
}
