import { NextResponse } from "next/server";
import databaseConnection from "@/database/connection";
import { errorResponseSchema } from "../schemas/errorResponseSchema";
import { getTemporaryUserId } from "../utils/tempUser";
import {
  deleteConversation,
  getConversation,
  getUserConversations,
} from "../services/conversationService";
import {
  conversationDeleteResponseSchema,
  conversationDetailResponseSchema,
  conversationListResponseSchema,
} from "../schemas/conversation/conversationResponseSchema";

export const getConversationsController = async () => {
  try {
    await databaseConnection();
    const userId = getTemporaryUserId();

    const conversations = await getUserConversations(userId);

    const response = conversationListResponseSchema.parse({
      success: true,
      conversations: conversations.map((conversation) => ({
        ...conversation,
        _id: conversation._id.toString(),
      })),
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error("Failed to fetch conversations:", error);

    const response = errorResponseSchema.parse({
      success: false,
      message: "Unable to fetch conversations",
    });

    return NextResponse.json(response, {
      status: 500,
    });
  }
};

export const getConversationController = async (conversationId: string) => {
  try {
    await databaseConnection();
    const userId = getTemporaryUserId();

    const result = await getConversation(conversationId, userId);

    const response = conversationDetailResponseSchema.parse({
      success: true,

      conversation: {
        ...result.conversation,
        _id: result.conversation._id.toString(),
      },

      messages: result.messages.map((message) => ({
        ...message,
        _id: message._id.toString(),
      })),
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error("Failed to fetch conversation:", error);

    const response = errorResponseSchema.parse({
      success: false,
      message: "Unable to fetch conversation",
    });

    return NextResponse.json(response, {
      status: 404,
    });
  }
};

export const deleteConversationController = async (conversationId: string) => {
  try {
    await databaseConnection();
    const userId = getTemporaryUserId();

    const result = await deleteConversation(conversationId, userId);

    const response = conversationDeleteResponseSchema.parse({
      success: true,
      conversationId: result.conversationId,
      message: "Conversation deleted successfully",
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error("Failed to delete conversation:", error);

    const response = errorResponseSchema.parse({
      success: false,
      message: "Unable to delete conversation",
    });

    return NextResponse.json(response, {
      status: 404,
    });
  }
};
