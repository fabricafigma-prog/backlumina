import { Injectable } from '@nestjs/common';
import { ChatMessageDto } from './dto/chat-message.dto';

@Injectable()
export class ChatService {
  handleMessage(dto: ChatMessageDto) {
    const text = dto.message?.toLowerCase().trim();

    if (!text) {
      return {
        ok: false,
        error: 'Mensaje vacío',
      };
    }

    if (
      text.includes('hola') ||
      text.includes('quien eres') ||
      text.includes('qué eres') ||
      text.includes('que haces') ||
      text.includes('qué haces')
    ) {
      return {
        ok: true,
        sessionId: dto.sessionId,
        mode: 'onboarding',
        intent: 'WELCOME',
        answer:
          'Hola, soy Lumina. Puedo ayudarte a orientarte en la plataforma, responder dudas generales y más adelante consultar información específica.',
        sources: [],
        suggestions: [
          'Qué puedes hacer',
          'Cómo usar la plataforma',
          'Consultar documentos',
        ],
      };
    }

    return {
      ok: true,
      sessionId: dto.sessionId,
      mode: 'assistant',
      intent: 'FALLBACK',
      answer:
        'Ya recibí tu mensaje correctamente. El backend del chat ya está funcionando.',
      sources: [],
      suggestions: ['Qué puedes hacer', 'Ayuda'],
    };
  }
}