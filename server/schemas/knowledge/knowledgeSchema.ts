import { z } from "zod";

export const knowledgeSourceTypeSchema = z.enum([
  "hrms_documentation",
  "employee_handbook",
]);

export const knowledgeTypeSchema = z.enum([
  "module",
  "workflow",
  "business_rule",
  "api",
  "data_model",
  "ui",
  "faq",
  "concept",
  "policy",
]);

export const knowledgeChunkSchema = z.object({
  documentId: z.string(),
  sourceType: knowledgeSourceTypeSchema,
  title: z.string(),
  content: z.string(),
  type: knowledgeTypeSchema,
  module: z.string().optional(),
  topic: z.string().optional(),
  userRoles: z.array(z.string()).default([]),
  relatedModules: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  source: z.object({
    fileName: z.string(),
    section: z.string().optional(),
    page: z.number().optional(),
  }),

  chunkIndex: z.number().int().nonnegative(),
});

export type KnowledgeChunkInput = z.infer<typeof knowledgeChunkSchema>;