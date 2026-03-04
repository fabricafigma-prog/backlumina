import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { v4 as uuid } from "uuid";

import { GeminiService } from "../../gemini/gemini.service";
import { VectorStoreService } from "../services/vectorstore.service";
import { chunkText } from "../utils/chunk";

/**
 * pdf-parse: en algunos entornos exporta como función (CJS),
 * y en otros como { default: function } (ESM transpiled).
 * Este resolver cubre ambos casos.
 */
const pdfParseMod: any = require("pdf-parse");
const pdfParseFn: any =
  (typeof pdfParseMod === "function" && pdfParseMod) ||
  (typeof pdfParseMod?.default === "function" && pdfParseMod.default);

// (Opcional) Logs de diagnóstico al arrancar. Puedes borrarlos cuando funcione.
// console.log("[RAG] pdf-parse typeof:", typeof pdfParseMod);
// console.log("[RAG] pdf-parse keys:", pdfParseMod ? Object.keys(pdfParseMod) : []);
// console.log("[RAG] pdfParseFn typeof:", typeof pdfParseFn);

@Controller("rag/:domain/documents")
export class RagDocumentsController {
  constructor(private gemini: GeminiService, private vs: VectorStoreService) {}

  // GET /rag/:domain/documents -> lista documentos (agrupa chunks por documentId)
  @Get()
  async list(@Param("domain") domain: string) {
    const points = await this.vs.scrollByDomain(domain, 500);

    const map = new Map<string, { documentId: string; title: string; chunks: number }>();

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
  @Post()
  @UseInterceptors(FileInterceptor("file"))
  async upload(
    @Param("domain") domain: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
  ) {
    try {
      if (!file?.buffer) throw new BadRequestException("Archivo requerido (field: file).");

      const title = body.title ?? file.originalname ?? "Documento";
      const visibility = body.visibility ? JSON.parse(body.visibility) : {};
      const metadata = body.metadata ? JSON.parse(body.metadata) : {};

      console.log("[RAG] upload start", { domain, title, size: file.size });

      if (typeof pdfParseFn !== "function") {
        throw new Error("pdf-parse no exporta una función callable (pdfParseFn no es function).");
      }

      // 1) extraer texto del PDF
      const parsed = await pdfParseFn(file.buffer);
      const text = ((parsed as any)?.text ?? "").trim();
      console.log("[RAG] pdf parsed", { textLen: text.length });
      if (!text) throw new BadRequestException("No se pudo extraer texto del PDF.");

      // 2) chunking
      const chunks = chunkText(text, 2000, 200);
      console.log("[RAG] chunking", { chunks: chunks.length });

      // 3) ids
      const documentId = uuid();

      // 4) embeddings (Gemini)
      const vectors = await this.gemini.embedBatch(chunks);
      console.log("[RAG] embeddings", { vectors: vectors.length, vecLen: vectors[0]?.length });

      if (!vectors[0]?.length) throw new Error("Embeddings vacíos (Gemini no devolvió vector).");

      // 5) upsert a Qdrant
      const points = chunks.map((chunk, idx) => {
        const chunkId = uuid();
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
    } catch (e: any) {
      console.error("[RAG] upload failed:", e?.message ?? e);
      if (e?.response?.data) console.error("[RAG] provider response:", e.response.data);
      if (e?.stack) console.error(e.stack);
      throw e;
    }
  }
}