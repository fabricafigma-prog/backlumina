import { Injectable } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class GeminiService {
  private client: GoogleGenAI | null = null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn('[GeminiService] GEMINI_API_KEY no está definida');
      return;
    }

    this.client = new GoogleGenAI({ apiKey });
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  async ask(prompt: string): Promise<string> {
    if (!this.client) {
      throw new Error('Gemini is not configured. Missing GEMINI_API_KEY');
    }

    try {
      const response = await this.client.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
        contents: prompt,
        config: {
          temperature: 0,
        },
      });

      return response.text ?? '';
    } catch (error) {
      console.error('[GeminiService] Error llamando a Gemini:', error);
      throw error;
    }
  }
}