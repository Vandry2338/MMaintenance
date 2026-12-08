import "server-only";
import { z } from "zod";
import { fixturesEnabled, storeDomain } from "./config";

const API_VERSION = "2025-01";

/** A payment link for one custom amount: a Shopify draft order the resident pays online. */
export type PaymentLink = { name: string; invoiceUrl: string };

const ResultSchema = z.object({
  draftOrderCreate: z.object({
    draftOrder: z.object({ name: z.string(), invoiceUrl: z.string().url() }).nullable(),
    userErrors: z.array(z.object({ message: z.string() })),
  }),
});

/**
 * Creates a draft order with one custom line (for example "Deposit: Kitchen alteration") and
 * returns its invoice link. The job reference rides along as a note attribute, so staff can match
 * the payment. With fixtures on (local work and tests) it returns a test link and calls nothing.
 */
export async function createPaymentLink(input: {
  title: string;
  amountCents: number;
  email?: string;
  reference: string;
  kind: "deposit" | "balance";
}): Promise<PaymentLink> {
  if (!Number.isInteger(input.amountCents) || input.amountCents <= 0) {
    throw new Error("A payment link needs an amount above zero");
  }
  if (fixturesEnabled()) {
    return {
      name: `#D-${input.reference}-${input.kind}`,
      invoiceUrl: `https://${storeDomain()}/invoices/test-${input.reference}-${input.kind}`,
    };
  }
  const token = process.env.SHOPIFY_ADMIN_TOKEN;
  if (!token) throw new Error("Shopify Admin API is not configured.");
  const res = await fetch(`https://${storeDomain()}/admin/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({
      query:
        "mutation Draft($input: DraftOrderInput!) { draftOrderCreate(input: $input) { draftOrder { name invoiceUrl } userErrors { message } } }",
      variables: {
        input: {
          email: input.email || undefined,
          note: `Estate Home Care ${input.kind} for ${input.reference}`,
          customAttributes: [
            { key: "job_ref", value: input.reference },
            { key: "payment", value: input.kind },
          ],
          lineItems: [
            {
              title: input.title,
              quantity: 1,
              originalUnitPrice: (input.amountCents / 100).toFixed(2),
              requiresShipping: false,
              taxable: true,
            },
          ],
        },
      },
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Shopify Admin API responded ${res.status}`);
  const body = (await res.json()) as { data?: unknown; errors?: unknown };
  if (body.errors) throw new Error("Shopify Admin API returned errors");
  const out = ResultSchema.parse(body.data).draftOrderCreate;
  if (!out.draftOrder)
    throw new Error(out.userErrors[0]?.message ?? "Shopify did not create the payment link");
  return out.draftOrder;
}
