"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiService = void 0;
const common_1 = require("@nestjs/common");
const genai_1 = require("@google/genai");
const env_service_1 = require("../env/env.service");
let GeminiService = class GeminiService {
    constructor(env) {
        this.env = env;
        const apiKey = this.env.env.GEMINI_API_KEY;
        this.client = new genai_1.GoogleGenAI({ apiKey });
    }
    async generateText(prompt) {
        const model = this.env.env.GEMINI_MODEL ?? "gemini-1.5-flash";
        const res = await this.client.models.generateContent({
            model,
            contents: [{ role: "user", parts: [{ text: prompt }] }],
        });
        return (res?.text ??
            res?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") ??
            "");
    }
    async embed(text) {
        const model = this.env.env.GEMINI_EMBED_MODEL ?? "text-embedding-004";
        const res = await this.client.models.embedContent({
            model,
            contents: [{ role: "user", parts: [{ text }] }],
        });
        const values = res?.embedding?.values;
        if (!Array.isArray(values))
            throw new Error("No se pudo obtener embedding.");
        return values;
    }
    async embedBatch(texts) {
        const limit = 5;
        const out = [];
        for (let i = 0; i < texts.length; i += limit) {
            const slice = texts.slice(i, i + limit);
            out.push(...(await Promise.all(slice.map((t) => this.embed(t)))));
        }
        return out;
    }
};
exports.GeminiService = GeminiService;
exports.GeminiService = GeminiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [env_service_1.EnvService])
], GeminiService);
