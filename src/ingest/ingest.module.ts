import { Module } from "@nestjs/common";
import { IngestController } from "./ingest.controller";
import { IngestService } from "./ingest.service";
import { DbModule } from "../db/db.module";
import { GeminiModule } from "../gemini/gemini.module";

@Module({
  imports: [DbModule, GeminiModule],
  controllers: [IngestController],
  providers: [IngestService],
})
export class IngestModule {}