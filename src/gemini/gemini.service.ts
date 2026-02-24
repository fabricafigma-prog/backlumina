import { Injectable } from "@nestjs/common";
import { GoogleGenAI } from "@google/genai";
import { EnvService } from "../env/env.service";

@Injectable()
export class GeminiService {
  private readonly client: GoogleGenAI;

  constructor(private readonly env: EnvService) {
    this.client = new GoogleGenAI({ apiKey: env.env.GEMINI_API_KEY });
  }

  async embed(text: string): Promise<number[]> {
    const model = this.env.env.GEMINI_EMBED_MODEL;

    const res = await this.client.models.embedContent({
      model,
      contents: [{ role: "user", parts: [{ text }] }],
    });

    // SDK devuelve un vector; normaliza a number[]
    const values = res.embeddings?.[0]?.values;
    if (!values || values.length === 0) throw new Error("Embedding vacío.");
    return values;
  }

  async answer(system: string, user: string): Promise<string> {
    const model = this.env.env.GEMINI_MODEL;

    const res = await this.client.models.generateContent({
  model,
  contents: [{ role: "user", parts: [{ text: user }] }],
  config: {
    systemInstruction: { parts: [{ text: system }] },
  },
});

return res.text ?? "";

    const text = res.text;
    if (!text) return "No fue posible generar una respuesta.";
    return text;
  }
}