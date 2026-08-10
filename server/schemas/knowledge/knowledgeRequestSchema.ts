import { z } from "zod";

export const knowledgeIngestionRequestSchema = z.object({});

export type KnowledgeIngestionRequest = z.infer<
  typeof knowledgeIngestionRequestSchema
>;
