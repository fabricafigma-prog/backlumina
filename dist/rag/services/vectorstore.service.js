"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VectorStoreService = void 0;
const common_1 = require("@nestjs/common");
const js_client_rest_1 = require("@qdrant/js-client-rest");
let VectorStoreService = class VectorStoreService {
    constructor() {
        this.collection = process.env.RAG_COLLECTION ?? "rag_chunks";
        this.dim = Number(process.env.RAG_EMBEDDING_DIM ?? "1536");
    }
    async onModuleInit() {
        const url = process.env.QDRANT_URL ?? "http://localhost:6333";
        this.client = new js_client_rest_1.QdrantClient({ url });
        await this.ensureCollection();
    }
    async ensureCollection() {
        const res = await this.client.getCollections();
        const exists = res.collections?.some((c) => c.name === this.collection);
        if (!exists) {
            await this.client.createCollection(this.collection, {
                vectors: { size: this.dim, distance: "Cosine" },
            });
        }
    }
    async listCollections() {
        const res = await this.client.getCollections();
        return res.collections?.map((c) => c.name) ?? [];
    }
    async upsert(points) {
        await this.client.upsert(this.collection, {
            wait: true,
            points: points.map((p) => ({
                id: p.id,
                vector: p.vector,
                payload: p.payload,
            })),
        });
    }
    async search(params) {
        const { vector, topK, domain, userRole, schoolId } = params;
        const must = [{ key: "domain", match: { value: domain } }];
        // Si payload.visibility.roles existe, debe contener userRole; si no existe, pasa (público)
        if (userRole) {
            must.push({
                should: [
                    { is_empty: { key: "visibility.roles" } },
                    { key: "visibility.roles", match: { value: userRole } },
                ],
            });
        }
        if (schoolId) {
            must.push({
                should: [
                    { is_empty: { key: "visibility.schoolIds" } },
                    { key: "visibility.schoolIds", match: { value: schoolId } },
                ],
            });
        }
        const res = await this.client.search(this.collection, {
            vector,
            limit: topK,
            with_payload: true,
            with_vector: false,
            filter: { must },
        });
        return res.map((r) => ({
            id: String(r.id),
            score: r.score,
            payload: r.payload,
        }));
    }
    // Para listar documentos por domain sin tener tabla en Postgres:
    // hace scroll de puntos y luego agrupas por documentId en el controller.
    async scrollByDomain(domain, limit = 500) {
        const res = await this.client.scroll(this.collection, {
            limit,
            with_payload: true,
            with_vector: false,
            filter: { must: [{ key: "domain", match: { value: domain } }] },
        });
        return (res.points?.map((p) => ({
            id: String(p.id),
            payload: p.payload,
        })) ?? []);
    }
};
exports.VectorStoreService = VectorStoreService;
exports.VectorStoreService = VectorStoreService = __decorate([
    (0, common_1.Injectable)()
], VectorStoreService);
