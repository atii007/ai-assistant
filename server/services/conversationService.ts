import { randomUUID } from "crypto";

import {
  createConversation,
  deleteConversationByConversationIdAndUserId,
  findConversationByConversationIdAndUserId,
  findConversationsByUserId,
  updateConversationTimestamp,
} from "../repositories/conversationRepository";

import {
  createMessage,
  deleteMessagesByConversationId,
  findMessagesByConversationId,
  getConversationMessages,
} from "../repositories/messageRepository";

export const createNewConversation = async (userId: string, title?: string) => {
  const conversationId = randomUUID();

  const conversation = await createConversation(conversationId, userId, title);

  return conversation;
};

export const getUserConversations = async (userId: string) => {
  return findConversationsByUserId(userId);
};

export const getConversation = async (
  conversationId: string,
  userId: string,
) => {
  const conversation = await findConversationByConversationIdAndUserId(
    conversationId,
    userId,
  );

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  const messages = await findMessagesByConversationId(conversationId);

  return {
    conversation,
    messages,
  };
};

export const saveConversationMessage = async ({
  conversationId,
  role,
  content,
}: {
  conversationId: string;
  role: "user" | "assistant";
  content: string;
}) => {
  return createMessage({
    conversationId,
    role,
    content,
  });
};

export const getConversationHistory = async (
  conversationId: string,
  limit = 20,
) => {
  return getConversationMessages(conversationId, limit);
};

export const deleteConversation = async (
  conversationId: string,
  userId: string,
) => {
  const conversation = await deleteConversationByConversationIdAndUserId(
    conversationId,
    userId,
  );

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  await deleteMessagesByConversationId(conversationId);

  return {
    conversationId,
  };
};

export const touchConversation = async (
  conversationId: string,
  userId: string,
) => {
  return updateConversationTimestamp(conversationId, userId);
};

