import { z } from "zod";

const ingestedDocumentSchema = z.object({
  documentId: z.string(),
  sourceType: z.string(),
  totalChunks: z.number().int().nonnegative(),
});

export const knowledgeIngestionResponseSchema = z.object({
  success: z.boolean(),
  documents: z.array(ingestedDocumentSchema).optional(),
  documentId: z.string().optional(),
  totalChunks: z.number().int().nonnegative(),
  message: z.string(),
});

export type KnowledgeIngestionResponse = z.infer<
  typeof knowledgeIngestionResponseSchema
>;
