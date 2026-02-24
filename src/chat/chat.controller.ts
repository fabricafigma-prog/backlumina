import { Body, Controller, Post, BadRequestException } from "@nestjs/common";
import { ChatService } from "./chat.service";
import { ChatSchema } from "./dto/chat.dto";

@Controller("chat")
export class ChatController {
  constructor(private readonly service: ChatService) {}

  @Post()
  async chat(@Body() body: unknown) {
    const parsed = ChatSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());

    return this.service.chat(parsed.data.scope, parsed.data.message);
  }
}