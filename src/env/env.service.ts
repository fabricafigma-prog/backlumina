import { Injectable } from "@nestjs/common";
import { envSchema } from "./env.schema";

export type Env = {
  DATABASE_URL: string;
  USE_DB: boolean;

  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  GEMINI_EMBED_MODEL?: string;

  GROK_API_KEY: string;
  GROK_BASE_URL: string;
  GROK_MODEL: string;
};

@Injectable()
export class EnvService {
  // 👇 público para que env.env.X no rompa
  public readonly env: Env;

  constructor() {
    this.env = envSchema.parse(process.env);
  }
}