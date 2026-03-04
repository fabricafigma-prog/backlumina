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
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const db_service_1 = require("../db/db.service");
const gemini_service_1 = require("../gemini/gemini.service");
console.log("USE_DB =", process.env.USE_DB);
let ChatService = class ChatService {
    constructor(db, gemini) {
        this.db = db;
        this.gemini = gemini;
        this.MIN_SIMILARITY = 0.2;
    }
    systemPrompt() {
        return [
            "Responde SOLO con la información del CONTEXTO.",
            "Si no está en el CONTEXTO, responde: 'No encuentro esa información en los documentos cargados para este tema/subtema.'",
            "No inventes. No uses conocimiento externo.",
        ].join("\n");
    }
    userPrompt(ctx, message) {
        return `CONTEXTO:\n${ctx}\n\nPREGUNTA:\n${message}`;
    }
    async chat(scope, message) {
        const useDb = process.env.USE_DB !== "false";
        if (!useDb) {
            return { answer: "USE_DB=false. Activa USE_DB=true para usar la base de datos." };
        }
        const q = await this.gemini.embed(message);
        const vec = `[${q.join(",")}]`;
        const sql = `
      SELECT content, 1 - (embedding <=> $1::vector) AS similarity
      FROM doc_chunks
      WHERE topic = $2 AND subtopic = $3
      ORDER BY embedding <=> $1::vector
      LIMIT 8
    `;
        const { rows } = await this.db.pool.query(sql, [vec, scope.topic, scope.subtopic]);
        if (!rows.length || Number(rows[0].similarity) < this.MIN_SIMILARITY) {
            return { answer: "No encuentro esa información en los documentos cargados para este tema/subtema." };
        }
        const ctx = rows.map((r) => r.content).join("\n\n");
        const answer = await this.gemini.generateText(`${this.systemPrompt()}\n\n${this.userPrompt(ctx, message)}`);
        return { answer };
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [db_service_1.DbService,
        gemini_service_1.GeminiService])
], ChatService);
