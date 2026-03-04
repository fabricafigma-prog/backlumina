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
exports.RagDocumentsController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const uuid_1 = require("uuid");
const gemini_service_1 = require("../../gemini/gemini.service");
const vectorstore_service_1 = require("../services/vectorstore.service");
const chunk_1 = require("../utils/chunk");
/**
 * pdf-parse: en algunos entornos exporta como función (CJS),
 * y en otros como { default: function } (ESM transpiled).
 * Este resolver cubre ambos casos.
 */
const pdfParseMod = require("pdf-parse");
const pdfParseFn = (typeof pdfParseMod === "function" && pdfParseMod) ||
    (typeof pdfParseMod?.default === "function" && pdfParseMod.default);
// (Opcional) Logs de diagnóstico al arrancar. Puedes borrarlos cuando funcione.
// console.log("[RAG] pdf-parse typeof:", typeof pdfParseMod);
// console.log("[RAG] pdf-parse keys:", pdfParseMod ? Object.keys(pdfParseMod) : []);
// console.log("[RAG] pdfParseFn typeof:", typeof pdfParseFn);
let RagDocumentsController = class RagDocumentsController {
    constructor(gemini, vs) {
        this.gemini = gemini;
        this.vs = vs;
    }
    // GET /rag/:domain/documents -> lista documentos (agrupa chunks por documentId)
    async list(domain) {
        const points = await this.vs.scrollByDomain(domain, 500);
        const map = new Map();
        for (const p of points) {
            const docId = p.payload.documentId;
            const title = p.payload.docTitle ?? "Documento";
            const prev = map.get(docId);
            map.set(docId, {
                documentId: docId,
                title,
                chunks: (prev?.chunks ?? 0) + 1,
            });
        }
        return { domain, documents: Array.from(map.values()) };
    }
    // POST /rag/:domain/documents -> sube PDF, chunking, embeddings, upsert Qdrant
    async upload(domain, file, body) {
        try {
            if (!file?.buffer)
                throw new common_1.BadRequestException("Archivo requerido (field: file).");
            const title = body.title ?? file.originalname ?? "Documento";
            const visibility = body.visibility ? JSON.parse(body.visibility) : {};
            const metadata = body.metadata ? JSON.parse(body.metadata) : {};
            console.log("[RAG] upload start", { domain, title, size: file.size });
            if (typeof pdfParseFn !== "function") {
                throw new Error("pdf-parse no exporta una función callable (pdfParseFn no es function).");
            }
            // 1) extraer texto del PDF
            const parsed = await pdfParseFn(file.buffer);
            const text = (parsed?.text ?? "").trim();
            console.log("[RAG] pdf parsed", { textLen: text.length });
            if (!text)
                throw new common_1.BadRequestException("No se pudo extraer texto del PDF.");
            // 2) chunking
            const chunks = (0, chunk_1.chunkText)(text, 2000, 200);
            console.log("[RAG] chunking", { chunks: chunks.length });
            // 3) ids
            const documentId = (0, uuid_1.v4)();
            // 4) embeddings (Gemini)
            const vectors = await this.gemini.embedBatch(chunks);
            console.log("[RAG] embeddings", { vectors: vectors.length, vecLen: vectors[0]?.length });
            if (!vectors[0]?.length)
                throw new Error("Embeddings vacíos (Gemini no devolvió vector).");
            // 5) upsert a Qdrant
            const points = chunks.map((chunk, idx) => {
                const chunkId = (0, uuid_1.v4)();
                return {
                    id: chunkId,
                    vector: vectors[idx],
                    payload: {
                        domain,
                        documentId,
                        docTitle: title,
                        chunkId,
                        chunkIndex: idx,
                        text: chunk,
                        metadata,
                        visibility,
                    },
                };
            });
            console.log("[RAG] upsert points", { count: points.length });
            await this.vs.upsert(points);
            console.log("[RAG] upsert ok", { documentId });
            return { ok: true, domain, documentId, title, chunks: chunks.length };
        }
        catch (e) {
            console.error("[RAG] upload failed:", e?.message ?? e);
            if (e?.response?.data)
                console.error("[RAG] provider response:", e.response.data);
            if (e?.stack)
                console.error(e.stack);
            throw e;
        }
    }
};
exports.RagDocumentsController = RagDocumentsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Param)("domain")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RagDocumentsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)("file")),
    __param(0, (0, common_1.Param)("domain")),
    __param(1, (0, common_1.UploadedFile)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], RagDocumentsController.prototype, "upload", null);
exports.RagDocumentsController = RagDocumentsController = __decorate([
    (0, common_1.Controller)("rag/:domain/documents"),
    __metadata("design:paramtypes", [gemini_service_1.GeminiService, vectorstore_service_1.VectorStoreService])
], RagDocumentsController);
