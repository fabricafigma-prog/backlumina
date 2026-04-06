import { Body, Controller, Get, Post } from '@nestjs/common';
import { RagService } from './rag.service';
import { AskDto } from './dto/ask.dto';

@Controller('rag')
export class RagController {
  constructor(private readonly ragService: RagService) {}

  @Get('health')
  async health() {
    return this.ragService.health();
  }

  @Post('ask')
  async ask(@Body() body: AskDto) {
    return this.ragService.ask(body.question);
  }
}