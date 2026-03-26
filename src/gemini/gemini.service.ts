import { Injectable } from "@nestjs/common";
import { GoogleGenAI } from "@google/genai";
import { EnvService } from "../env/env.service";

@Injectable()
export class GeminiService {
  private client: GoogleGenAI;

  constructor(private env: EnvService) {
    const apiKey = this.env.env.GEMINI_API_KEY;
    this.client = new GoogleGenAI({ apiKey });
  }

  async generateText(prompt: string): Promise<string> {
    const model = this.env.env.GEMINI_MODEL ?? "gemini-1.5-flash";
    const res = await this.client.models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    return (
      (res as any)?.text ??
      (res as any)?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("") ??
      ""
    );
  }

  async embed(text: string): Promise<number[]> {
    const model = this.env.env.GEMINI_EMBED_MODEL ?? "text-embedding-004";
    const res = await this.client.models.embedContent({
      model,
      contents: [{ role: "user", parts: [{ text }] }],
    });

    const singleValues = (res as any)?.embedding?.values;
    const batchValues = (res as any)?.embeddings?.[0]?.values;
    const values = Array.isArray(singleValues) ? singleValues : batchValues;
    if (!Array.isArray(values)) throw new Error("No se pudo obtener embedding.");
    return values as number[];
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    const limit = 5;
    const out: number[][] = [];
    for (let i = 0; i < texts.length; i += limit) {
      const slice = texts.slice(i, i + limit);
      out.push(...(await Promise.all(slice.map((t) => this.embed(t)))));
    }
    return out;
  }
}

