import { z } from "zod";

const searchResultSchema = z.object({
  _id: z.string(),
  documentId: z.string(),
  sourceType: z.string(),
  title: z.string(),
  content: z.string(),
  section: z.string(),
  subsection: z.string().optional(),
  chunkIndex: z.number().int(),
  score: z.number(),
});

export const searchResponseSchema = z.object({
  success: z.literal(true),
  results: z.array(searchResultSchema),
});

export type SearchResponse = z.infer<typeof searchResponseSchema>;
