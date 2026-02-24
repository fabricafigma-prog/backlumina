import { Body, Controller, Post, BadRequestException } from "@nestjs/common";
import { z } from "zod";
import { IngestService } from "./ingest.service";

const IngestSchema = z.object({
  scope: z.object({ topic: z.string().min(1), subtopic: z.string().min(1) }),
  text: z.string().min(1),
});

@Controller("ingest")
export class IngestController {
  constructor(private readonly service: IngestService) {}

  @Post()
  async ingest(@Body() body: unknown) {
    const parsed = IngestSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());

    return this.service.ingestOne(parsed.data.scope, parsed.data.text);
  }
}
