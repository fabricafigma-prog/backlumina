import { Module } from "@nestjs/common";
import { EnvModule } from "../env/env.module";
import { GeminiService } from "./gemini.service";


@Module({
  imports: [EnvModule],
  providers: [GeminiService],
  exports: [GeminiService],
})
export class GeminiModule {}