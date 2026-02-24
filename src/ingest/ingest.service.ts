import { Injectable } from "@nestjs/common";
import { DbService } from "../db/db.service";
import { GeminiService } from "../gemini/gemini.service";

function chunkText(text: string, maxChars = 2500, overlap = 300) {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    const end = Math.min(text.length, i + maxChars);
    chunks.push(text.slice(i, end));
    i = end - overlap;
    if (i < 0) i = 0;
    if (end === text.length) break;
  }
  return chunks.map((c) => c.trim()).filter(Boolean);
}

@Injectable()
export class IngestService {
  constructor(
    private readonly db: DbService,
    private readonly gemini: GeminiService,
  ) {}

  async ingestOne(scope: { topic: string; subtopic: string }, fullText: string) {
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

      await this.db.pool.query(
        `INSERT INTO doc_chunks(topic, subtopic, content, embedding)
         VALUES ($1, $2, $3, $4::vector)`,
        [scope.topic, scope.subtopic, content, vec],
      );
    }

    return { inserted: chunks.length };
  }
}
 

  