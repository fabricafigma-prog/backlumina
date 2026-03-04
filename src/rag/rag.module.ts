import { Module } from "@nestjs/common";
import { GeminiModule } from "../gemini/gemini.module";
import { RagController } from "./rag.controller";
import { RagDocumentsController } from "./controllers/rag-documents.controller";
import { RagChatController } from "./controllers/rag-chat.controller";
import { VectorStoreService } from "./services/vectorstore.service";

@Module({
  imports: [GeminiModule],
  controllers: [RagController, RagDocumentsController, RagChatController],
  providers: [VectorStoreService],
  exports: [VectorStoreService],
})
export class RagModule {}