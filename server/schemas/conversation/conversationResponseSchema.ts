import { z } from "zod";

const conversationMessageSchema = z.object({
  _id: z.string(),
  conversationId: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
});

const conversationSummarySchema = z.object({
  _id: z.string(),
  conversationId: z.string(),
  userId: z.string(),
  title: z.string().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

const conversationDetailSchema = conversationSummarySchema;

export const conversationListResponseSchema = z.object({
  success: z.boolean(),
  conversations: z.array(conversationSummarySchema),
});

export const conversationDetailResponseSchema = z.object({
  success: z.boolean(),
  conversation: conversationDetailSchema,
  messages: z.array(conversationMessageSchema),
});

export const conversationDeleteResponseSchema = z.object({
  success: z.boolean(),
  conversationId: z.string(),
  message: z.string(),
});

export type ConversationMessage = z.infer<typeof conversationMessageSchema>;

export type ConversationSummary = z.infer<typeof conversationSummarySchema>;

export type ConversationDetail = z.infer<typeof conversationDetailSchema>;
