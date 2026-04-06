import { IsOptional, IsString } from 'class-validator';
export class ChatMessageDto {
  sessionId: string;
  message: string;
  mode?: string;
}