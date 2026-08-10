import { z } from "zod";

const chatSourceSchema = z.object({
  documentId: z.string(),
  sourceType: z.string(),
  title: z.string(),
  section: z.string(),
  subsection: z.string().optional(),
  content: z.string(),
  score: z.number(),
});

export const chatResponseSchema = z.object({
  success: z.boolean(),
  conversationId: z.string().uuid(),
  answer: z.string(),
  sources: z.array(chatSourceSchema),
});

export type ChatResponse = z.infer<typeof chatResponseSchema>;
