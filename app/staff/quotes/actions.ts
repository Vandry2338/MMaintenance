"use server";

import { z } from "zod";
import { requireRole } from "@/lib/auth/require-role";
import { projectPayments } from "@/lib/jobs/rules";
import { createPaymentLink } from "@/lib/shopify/draft-orders";
import { amountToCents, formatRand } from "@/lib/shopify/map";

export type QuoteLinks =
  | { ok: false; error: string }
  | {
      ok: true;
      reference: string;
      totalCents: number;
      depositCents: number;
      balanceCents: number;
      depositUrl: string;
      balanceUrl: string;
      message: string;
    }
  | null;

const Input = z.object({
  title: z.string().trim().min(3, "Name the project").max(120),
  total: z
    .string()
    .trim()
    .regex(/^\d+([.,]\d{1,2})?$/, "Enter the quote in rand, for example 48500"),
  firstName: z.string().trim().max(60).optional(),
  email: z
    .union([z.literal(""), z.string().trim().email("That email address doesn't look right")])
    .optional(),
  deposit: z.coerce.number().int().min(10).max(100).default(50),
});

/** Staff: turn an accepted project quote into a deposit link and a balance link. */
export async function createProjectLinks(_prev: QuoteLinks, form: FormData): Promise<QuoteLinks> {
  await requireRole("staff", "/staff/quotes");
  const p = Input.safeParse(Object.fromEntries(form));
  if (!p.success)
    return { ok: false, error: p.error.issues[0]?.message ?? "Something was missing" };
  const { title, firstName, email, deposit } = p.data;
  const totalCents = amountToCents(p.data.total.replace(",", "."));
  let split: { depositCents: number; balanceCents: number };
  try {
    split = projectPayments(totalCents, deposit);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "That quote can't be split" };
  }
  const reference = `P-${Date.now().toString(36).toUpperCase()}`;
  try {
    const [d, b] = await Promise.all([
      createPaymentLink({
        title: `Deposit: ${title}`,
        amountCents: split.depositCents,
        email: email || undefined,
        reference,
        kind: "deposit",
      }),
      split.balanceCents > 0
        ? createPaymentLink({
            title: `Balance: ${title}`,
            amountCents: split.balanceCents,
            email: email || undefined,
            reference,
            kind: "balance",
          })
        : Promise.resolve({ name: "", invoiceUrl: "" }),
    ]);
    const hi = firstName ? `Hi ${firstName}, ` : "Hi, ";
    const message =
      `${hi}here is your quote for ${title}: ${formatRand(totalCents)} in total. ` +
      `To book, please pay the ${deposit}% deposit of ${formatRand(split.depositCents)} here: ${d.invoiceUrl}` +
      (split.balanceCents > 0
        ? ` The balance of ${formatRand(split.balanceCents)} is due before the final day on site: ${b.invoiceUrl}`
        : "") +
      ` Estate Home Care (ref ${reference})`;
    return {
      ok: true,
      reference,
      totalCents,
      ...split,
      depositUrl: d.invoiceUrl,
      balanceUrl: b.invoiceUrl,
      message,
    };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Shopify could not create the links",
    };
  }
}
