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
exports.IngestService = void 0;
const common_1 = require("@nestjs/common");
const db_service_1 = require("../db/db.service");
const gemini_service_1 = require("../gemini/gemini.service");
function chunkText(text, maxChars = 2500, overlap = 300) {
    const chunks = [];
    let i = 0;
    while (i < text.length) {
        const end = Math.min(text.length, i + maxChars);
        chunks.push(text.slice(i, end));
        i = end - overlap;
        if (i < 0)
            i = 0;
        if (end === text.length)
            break;
    }
    return chunks.map((c) => c.trim()).filter(Boolean);
}
let IngestService = class IngestService {
    constructor(db, gemini) {
        this.db = db;
        this.gemini = gemini;
    }
    async ingestOne(scope, fullText) {
        const useDb = process.env.USE_DB !== "false";
        const chunks = chunkText(fullText);
        // MODO SIN DB: no hace nada persistente (solo confirma)
        if (!useDb) {
            // Si quieres memoria temporal, se implementa en ChatService
            return { inserted: chunks.length };
        }
        for (const content of chunks) {
            const emb = await this.gemini.embed(content);
            const vec = `[${emb.join(",")}]`;
            await this.db.pool.query(`INSERT INTO doc_chunks(topic, subtopic, content, embedding)
         VALUES ($1, $2, $3, $4::vector)`, [scope.topic, scope.subtopic, content, vec]);
        }
        return { inserted: chunks.length };
    }
};
exports.IngestService = IngestService;
exports.IngestService = IngestService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [db_service_1.DbService,
        gemini_service_1.GeminiService])
], IngestService);
