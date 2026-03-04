import { Injectable, OnModuleInit } from "@nestjs/common";
import { QdrantClient } from "@qdrant/js-client-rest";

export type RagPointPayload = {
  domain: string;
  documentId: string;
  docTitle: string;
  chunkId: string;
  chunkIndex: number;
  text: string;
  metadata?: Record<string, any>;
  visibility?: { roles?: string[]; schoolIds?: string[] };
};

@Injectable()
export class VectorStoreService implements OnModuleInit {
  private client!: QdrantClient;
  private collection = process.env.RAG_COLLECTION ?? "rag_chunks";
  private dim = Number(process.env.RAG_EMBEDDING_DIM ?? "1536");

  async onModuleInit() {
    const url = process.env.QDRANT_URL ?? "http://localhost:6333";
    this.client = new QdrantClient({ url });
    await this.ensureCollection();
  }

  private async ensureCollection() {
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

  async upsert(points: Array<{ id: string; vector: number[]; payload: RagPointPayload }>) {
    await this.client.upsert(this.collection, {
      wait: true,
      points: points.map((p) => ({
        id: p.id,
        vector: p.vector,
        payload: p.payload,
      })),
    });
  }

  async search(params: {
    vector: number[];
    topK: number;
    domain: string;
    userRole?: string;
    schoolId?: string;
  }) {
    const { vector, topK, domain, userRole, schoolId } = params;

    const must: any[] = [{ key: "domain", match: { value: domain } }];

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
      payload: r.payload as RagPointPayload,
    }));
  }

  // Para listar documentos por domain sin tener tabla en Postgres:
  // hace scroll de puntos y luego agrupas por documentId en el controller.
  async scrollByDomain(domain: string, limit = 500) {
    const res = await this.client.scroll(this.collection, {
      limit,
      with_payload: true,
      with_vector: false,
      filter: { must: [{ key: "domain", match: { value: domain } }] },
    });

    return (
      res.points?.map((p) => ({
        id: String(p.id),
        payload: p.payload as RagPointPayload,
      })) ?? []
    );
  }
}