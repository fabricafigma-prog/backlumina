import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { RagModule } from "./rag/rag.module";
import { EnvModule } from "./env/env.module";
import { DbModule } from "./db/db.module";
import { TreeModule } from "./tree/tree.module";
import { IngestModule } from "./ingest/ingest.module";
import { ChatModule } from "./chat/chat.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EnvModule,
    DbModule,
    RagModule,     
    TreeModule,
    IngestModule,
    ChatModule,
  ],
})
export class AppModule {}