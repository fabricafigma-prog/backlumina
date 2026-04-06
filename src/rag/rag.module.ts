import { Module } from '@nestjs/common';
import { DbModule } from '../db/db.module';
import { GeminiModule } from '../gemini/gemini.module';
import { RagController } from './rag.controller';
import { RagService } from './rag.service';

@Module({
  imports: [DbModule, GeminiModule],
  controllers: [RagController],
  providers: [RagService],
})
export class RagModule {}