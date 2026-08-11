import { z } from "zod";

export const knowledgeDocumentItemSchema = z.object({
  documentId: z.string(),
  workspaceId: z.string(),
  fileName: z.string(),
  originalFileName: z.string(),
  fileType: z.enum(["pdf", "markdown", "text"]),
  mimeType: z.string(),
  fileSize: z.number(),
  sourceType: z.string(),
  title: z.string(),
  status: z.enum(["uploaded", "processing", "ready", "failed"]),
  chunkCount: z.number(),
  embeddingStatus: z.enum(["pending", "processing", "completed", "failed"]),
  errorMessage: z.string().optional(),
  createdAt: z.string().or(z.date()),
  updatedAt: z.string().or(z.date()),
});

export const knowledgeDocumentUploadResponseSchema = z.object({
  success: z.boolean(),
  document: knowledgeDocumentItemSchema,
  message: z.string().optional(),
});

export const knowledgeDocumentListResponseSchema = z.object({
  success: z.boolean(),
  documents: z.array(knowledgeDocumentItemSchema),
});

export const chunkPreviewSchema = z.object({
  chunkIndex: z.number(),
  title: z.string(),
  section: z.string(),
  subsection: z.string().optional(),
  content: z.string(),
});

export const knowledgeDocumentDetailResponseSchema = z.object({
  success: z.boolean(),
  document: knowledgeDocumentItemSchema,
  chunks: z.array(chunkPreviewSchema),
});

export const knowledgeDocumentDeleteResponseSchema = z.object({
  success: z.boolean(),
  documentId: z.string(),
  message: z.string(),
});

export type KnowledgeDocumentItem = z.infer<typeof knowledgeDocumentItemSchema>;
export type KnowledgeDocumentUploadResponse = z.infer<typeof knowledgeDocumentUploadResponseSchema>;
export type KnowledgeDocumentListResponse = z.infer<typeof knowledgeDocumentListResponseSchema>;
export type KnowledgeDocumentDetailResponse = z.infer<typeof knowledgeDocumentDetailResponseSchema>;
export type KnowledgeDocumentDeleteResponse = z.infer<typeof knowledgeDocumentDeleteResponseSchema>;
