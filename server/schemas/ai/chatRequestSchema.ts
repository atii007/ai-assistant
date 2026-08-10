import { z } from "zod";

export const chatRequestSchema = z.object({
  query: z.string().min(1, "Query is required"),
  limit: z.number().int().min(1).max(10).optional(),
  conversationId: z.string().uuid().optional(),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
