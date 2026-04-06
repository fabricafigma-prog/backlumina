import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { GeminiService } from '../gemini/gemini.service';

@Injectable()
export class RagService {
  constructor(
    private readonly db: DbService,
    private readonly gemini: GeminiService,
  ) {}

  async health() {
    try {
      return {
        ok: true,
        dbEnabled: this.db.isEnabled(),
        dbConnected: this.db.isConnected(),
        geminiConfigured: this.gemini.isConfigured(),
        message: this.db.isEnabled()
          ? this.db.isConnected()
            ? 'Backend activo con PostgreSQL'
            : 'Backend activo, PostgreSQL no disponible'
          : 'Backend activo sin PostgreSQL',
      };
    } catch (error: any) {
      console.error('[RagService.health] Error:', error);
      return {
        ok: false,
        message: error?.message ?? 'Health check failed',
      };
    }
  }

  async ask(question: string) {
    try {
      const prompt = `
res un asistente institucional de LUMINA.

Tu única fuente válida es el CONTEXTO proporcionado.
No debes usar conocimiento externo, suposiciones ni inferencias para completar información faltante.

Reglas obligatorias:
1. Responde únicamente con información respaldada explícitamente por el CONTEXTO.
2. Si el CONTEXTO no contiene evidencia suficiente, responde exactamente:
   "No encuentro esa información en la base documental disponible."
3. Si la pregunta está fuera del dominio del CONTEXTO, responde exactamente:
   "No encuentro esa información en la base documental disponible."
4. No inventes nombres, fechas, cargos, reglamentos, procesos ni cifras.
5. Si encuentras conflicto entre fragmentos, indícalo explícitamente.
6. Responde de forma breve, clara y precisa.
7. Cuando sea posible, cita el fragmento o documento fuente.

Pregunta:
${question}
      `.trim();

      const answer = await this.gemini.ask(prompt);

      return {
        ok: true,
        question,
        answer,
      };
    } catch (error: any) {
      console.error('[RagService.ask] Error:', error);
      return {
        ok: false,
        question,
        answer: null,
        message: error?.message ?? 'Error generando respuesta',
      };
    }
  }
}
