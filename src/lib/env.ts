import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.url(),
    HASH_ID_SALT: z.string().min(1),
    N8N_WEBHOOK_URL: z.string().min(1),
  },
  client: {
    NEXT_PUBLIC_WEBSITE_URL: z.string().min(1),
  },
  experimental__runtimeEnv: process.env as any,
});
