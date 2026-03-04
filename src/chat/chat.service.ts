import { Injectable } from "@nestjs/common";
import { DbService } from "../db/db.service";
import { GeminiService } from "../gemini/gemini.service";

type Scope = { topic: string; subtopic: string };
console.log("USE_DB =", process.env.USE_DB);

@Injectable()
export class ChatService {
    constructor(
    private readonly db: DbService,
    private readonly gemini: GeminiService,
  ) {}

  private readonly MIN_SIMILARITY = 0.2;

  private systemPrompt() {
    return [
      "Responde SOLO con la información del CONTEXTO.",
      "Si no está en el CONTEXTO, responde: 'No encuentro esa información en los documentos cargados para este tema/subtema.'",
      "No inventes. No uses conocimiento externo.",
    ].join("\n");
  }

  private userPrompt(ctx: string, message: string) {
    return `CONTEXTO:\n${ctx}\n\nPREGUNTA:\n${message}`;
  }

  async chat(scope: Scope, message: string) {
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

    const ctx = rows.map((r: any) => r.content).join("\n\n");
const answer = await this.gemini.generateText(
  `${this.systemPrompt()}\n\n${this.userPrompt(ctx, message)}`
);    return { answer };
  }
}