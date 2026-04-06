import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DbModule } from './db/db.module';
import { GeminiModule } from './gemini/gemini.module';
import { RagModule } from './rag/rag.module';
import { HealthModule } from './health/health.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DbModule,
    GeminiModule,
    RagModule,
    HealthModule,
    ChatModule,
  ],
})
export class AppModule {}