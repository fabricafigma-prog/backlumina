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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RagChatController = void 0;
const common_1 = require("@nestjs/common");
const gemini_service_1 = require("../../gemini/gemini.service");
const vectorstore_service_1 = require("../services/vectorstore.service");
let RagChatController = class RagChatController {
    constructor(gemini, vs) {
        this.gemini = gemini;
        this.vs = vs;
    }
    async ask(domain, body, req) {
        const question = String(body.question ?? "").trim();
        const topK = body.topK ? Number(body.topK) : 6;
        const role = req.user?.role; // ajusta si tu payload usa otro nombre
        const schoolId = req.user?.schoolId;
        // 1) embedding pregunta
        const qEmb = await this.gemini.embed(question);
        // 2) retrieval
        const hits = await this.vs.search({
            vector: qEmb,
            topK,
            domain,
            userRole: role,
            schoolId,
        });
        // 3) contexto
        const context = hits
            .map((h, i) => `[#${i + 1} | ${h.payload.docTitle}] ${h.payload.text}`)
            .join("\n\n");
        // 4) prompt
        const prompt = `Instrucciones:
Responde SOLO con base en el CONTEXTO. Si no está, di: "No encuentro esa información en los documentos cargados".
Incluye al final una sección "Citas" con los ids [#] usados.

CONTEXTO:
${context}

PREGUNTA:
${question}`;
        const answer = await this.gemini.generateText(prompt);
        const citations = hits.map((h, idx) => ({
            ref: `#${idx + 1}`,
            score: h.score,
            documentId: h.payload.documentId,
            title: h.payload.docTitle,
            chunkId: h.payload.chunkId,
            chunkIndex: h.payload.chunkIndex,
        }));
        return { answer, citations };
    }
};
exports.RagChatController = RagChatController;
__decorate([
    (0, common_1.Post)("ask"),
    __param(0, (0, common_1.Param)("domain")),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], RagChatController.prototype, "ask", null);
exports.RagChatController = RagChatController = __decorate([
    (0, common_1.Controller)("rag/:domain"),
    __metadata("design:paramtypes", [gemini_service_1.GeminiService, vectorstore_service_1.VectorStoreService])
], RagChatController);
