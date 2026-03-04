import { z } from "zod";

export const envSchema = z.object({
  DATABASE_URL: z.string(),
  USE_DB: z.coerce.boolean().default(true),

  // Gemini opcional
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().optional(),
  GEMINI_EMBED_MODEL: z.string().optional(),

  // Grok / xAI
  GROK_API_KEY: z.string(),
  GROK_BASE_URL: z.string().default("https://api.x.ai/v1"),
  GROK_MODEL: z.string().default("grok-2-latest"),
});