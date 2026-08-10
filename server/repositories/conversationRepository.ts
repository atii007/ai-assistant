import Conversation, { IConversation } from "../models/Conversation";

export const createConversation = async (
  conversationId: string,
  userId: string,
  title?: string,
): Promise<IConversation> => {
  return Conversation.create({
    conversationId,
    userId,
    title,
  });
};

export const findConversationByConversationIdAndUserId = async (
  conversationId: string,
  userId: string,
) => {
  return Conversation.findOne({
    conversationId,
    userId,
  }).lean();
};

export const findConversationsByUserId = async (userId: string) => {
  return Conversation.find({
    userId,
  })
    .sort({
      updatedAt: -1,
    })
    .lean();
};

export const deleteConversationByConversationIdAndUserId = async (
  conversationId: string,
  userId: string,
) => {
  return Conversation.findOneAndDelete({
    conversationId,
    userId,
  });
};

export const updateConversationTimestamp = async (
  conversationId: string,
  userId: string,
) => {
  return Conversation.findOneAndUpdate(
    { conversationId, userId },
    { $set: { updatedAt: new Date() } }
  );
};

