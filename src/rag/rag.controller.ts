import { Controller, Get } from "@nestjs/common";
import { VectorStoreService } from "./services/vectorstore.service";

@Controller("rag")
export class RagController {
  constructor(private vectorStore: VectorStoreService) {}

  @Get("health")
  async health() {
    const collections = await this.vectorStore.listCollections();
    return {
      ok: true,
      collections,
    };
  }
}