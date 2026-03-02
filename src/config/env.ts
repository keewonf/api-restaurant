import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(3333),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error("Invalid environment variables", z.treeifyError(_env.error));
  throw new Error("Invalid env variables");
}

export const env = _env.data;
