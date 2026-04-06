import { Body, Controller, Param, Post, Req } from "@nestjs/common";
import { GeminiService } from "../../gemini/gemini.service";
import { VectorStoreService } from "../services/vectorstore.service";

@Controller("rag/:domain")
export class RagChatController {
  constructor(private gemini: GeminiService, private vs: VectorStoreService) {}

  @Post("ask")
  async ask(@Param("domain") domain: string, @Body() body: any, @Req() req: any) {
    const question = String(body.question ?? "").trim();
    const topK = body.topK ? Number(body.topK) : 6;

    const role = req.user?.role;       // ajusta si tu payload usa otro nombre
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
}