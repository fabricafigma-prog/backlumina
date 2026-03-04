"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.envSchema = void 0;
const zod_1 = require("zod");
exports.envSchema = zod_1.z.object({
    DATABASE_URL: zod_1.z.string(),
    USE_DB: zod_1.z.coerce.boolean().default(true),
    // Gemini opcional
    GEMINI_API_KEY: zod_1.z.string().optional(),
    GEMINI_MODEL: zod_1.z.string().optional(),
    GEMINI_EMBED_MODEL: zod_1.z.string().optional(),
    // Grok / xAI
    GROK_API_KEY: zod_1.z.string(),
    GROK_BASE_URL: zod_1.z.string().default("https://api.x.ai/v1"),
    GROK_MODEL: zod_1.z.string().default("grok-2-latest"),
});
