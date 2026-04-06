
import { Injectable } from '@nestjs/common';

export type RetrievedChunk = {
  content: string;
  similarity?: number;
  metadata?: Record<string, any>;
};

@Injectable()
export class RetrievalService {
  async retrieve(_question: string): Promise<RetrievedChunk[]> {
    return [];
  }
}