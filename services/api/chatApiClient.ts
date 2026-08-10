import {
  ChatResponse,
  ChatSendRequestPayload,
  Conversation,
  ConversationDeleteResponse,
  ConversationDetailResponse,
  ConversationListResponse,
} from "@/types/chatTypes";

export class ChatApiError extends Error {
  public statusCode?: number;
  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = "ChatApiError";
    this.statusCode = statusCode;
  }
}

export async function sendChatMessage(
  payload: ChatSendRequestPayload
): Promise<ChatResponse> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new ChatApiError(
      data.message || "Unable to process your question. Please try again.",
      response.status
    );
  }

  return data as ChatResponse;
}

export async function fetchConversations(): Promise<Conversation[]> {
  const response = await fetch("/api/conversations", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new ChatApiError(
      data.message || "Unable to fetch conversations",
      response.status
    );
  }

  return (data as ConversationListResponse).conversations;
}

export async function fetchConversationDetail(
  conversationId: string
): Promise<ConversationDetailResponse> {
  const response = await fetch(`/api/conversations/${encodeURIComponent(conversationId)}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new ChatApiError(
      data.message || "Unable to open this conversation",
      response.status
    );
  }

  return data as ConversationDetailResponse;
}

export async function deleteConversation(
  conversationId: string
): Promise<ConversationDeleteResponse> {
  const response = await fetch(`/api/conversations/${encodeURIComponent(conversationId)}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new ChatApiError(
      data.message || "Unable to delete conversation",
      response.status
    );
  }

  return data as ConversationDeleteResponse;
}
