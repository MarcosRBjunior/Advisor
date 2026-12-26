import "server-only";

import { z } from "zod";

const optionalSecret = z
  .string()
  .trim()
  .optional()
  // An empty line copied from .env.example means "not set".
  .transform((value) => value || undefined);

const envSchema = z
  .object({
    PLACES_PROVIDER: z.enum(["fixture", "rapidapi"]).default("fixture"),
    RAPIDAPI_KEY: optionalSecret,
    OPENWEATHER_API_KEY: optionalSecret,
  })
  .superRefine((env, ctx) => {
    if (env.PLACES_PROVIDER === "rapidapi" && !env.RAPIDAPI_KEY) {
      ctx.addIssue({
        code: "custom",
        path: ["RAPIDAPI_KEY"],
        message: "Required when PLACES_PROVIDER is rapidapi",
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`,
    );
  }

  return result.data;
}

let cachedEnv: Env | undefined;

export function getEnv(): Env {
  cachedEnv ??= parseEnv(process.env);
  return cachedEnv;
}
