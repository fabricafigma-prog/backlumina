import { z } from "zod";

export const ScopeSchema = z.object({
  topic: z.string().min(1),
  subtopic: z.string().min(1),
});

export const ChatSchema = z.object({
  scope: ScopeSchema,
  message: z.string().min(1),
});

export type ScopeDto = z.infer<typeof ScopeSchema>;
export type ChatDto = z.infer<typeof ChatSchema>;