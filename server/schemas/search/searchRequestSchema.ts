import { z } from "zod";

export const searchRequestSchema = z.object({
  query: z.string().trim().min(1, "Query is required"),

  limit: z.number().int().min(1).max(20).default(5),
});

export type SearchRequest = z.infer<typeof searchRequestSchema>;
