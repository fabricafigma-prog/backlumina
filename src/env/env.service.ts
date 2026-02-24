import { Injectable } from "@nestjs/common";
import { z } from "zod";

const EnvSchema = z.object({
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().min(1),
  GEMINI_API_KEY: z.string().min(1),
  GEMINI_MODEL: z.string().default("gemini-2.5-flash"),
  GEMINI_EMBED_MODEL: z.string().default("text-embedding-004"),
});

export type Env = z.infer<typeof EnvSchema>;

@Injectable()
export class EnvService {
  readonly env: Env;

  constructor() {
    this.env = EnvSchema.parse(process.env);
  }
}