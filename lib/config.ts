import { z } from "zod";

const ConfigSchema = z.object({
  COMMISSION_RATE: z.coerce.number().min(0).max(1).default(0.14),
  GUARANTEE_DAYS: z.coerce.number().int().min(0).default(90),
  MEMBER_GUARANTEE_DAYS: z.coerce.number().int().min(0).default(180),
  CANCEL_FEE_CENTS: z.coerce.number().int().min(0).default(35000),
  CANCEL_FREE_HOURS: z.coerce.number().int().min(0).default(24),
  AUTO_SIGNOFF_HOURS: z.coerce.number().int().min(1).default(48),
});

export type AppConfig = z.infer<typeof ConfigSchema>;

/** Business settings from the environment (SPEC.md section 4). Throws if a value is invalid. */
export function readConfig(env: Record<string, string | undefined> = process.env): AppConfig {
  return ConfigSchema.parse({
    COMMISSION_RATE: env.COMMISSION_RATE || undefined,
    GUARANTEE_DAYS: env.GUARANTEE_DAYS || undefined,
    MEMBER_GUARANTEE_DAYS: env.MEMBER_GUARANTEE_DAYS || undefined,
    CANCEL_FEE_CENTS: env.CANCEL_FEE_CENTS || undefined,
    CANCEL_FREE_HOURS: env.CANCEL_FREE_HOURS || undefined,
    AUTO_SIGNOFF_HOURS: env.AUTO_SIGNOFF_HOURS || undefined,
  });
}
