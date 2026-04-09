import z from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type AppEnv = z.infer<typeof envSchema>;

// validate env at startup
// fails fast if DATABASE_URL is missing
// gives you typed env values
export function validateEnv(config: Record<string, unknown>): AppEnv {
  return envSchema.parse(config);
}
