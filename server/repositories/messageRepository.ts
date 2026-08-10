import Message, { IMessage, MessageRole } from "../models/Message";

export const createMessage = async ({
  conversationId,
  role,
  content,
}: {
  conversationId: string;
  role: MessageRole;
  content: string;
}): Promise<IMessage> => {
  return Message.create({
    conversationId,
    role,
    content,
  });
};

export const getConversationMessages = async (
  conversationId: string,
  limit = 20,
): Promise<IMessage[]> => {
  const messages = await Message.find({
    conversationId,
  })
    .sort({
      createdAt: -1,
    })
    .limit(limit)
    .lean();

  return messages.reverse() as IMessage[];
};

export const findMessagesByConversationId = async (conversationId: string) => {
  return Message.find({
    conversationId,
  })
    .sort({
      createdAt: 1,
    })
    .lean();
};

export const deleteMessagesByConversationId = async (
  conversationId: string,
) => {
  return Message.deleteMany({
    conversationId,
  });
};
