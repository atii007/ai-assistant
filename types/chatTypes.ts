export interface ChatSource {
  documentId: string;
  sourceType: string;
  title: string;
  section: string;
  subsection?: string;
  content: string;
  score: number;
}

export interface ChatMessage {
  _id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  updatedAt?: string;
  sources?: ChatSource[];
}

export interface Conversation {
  _id: string;
  conversationId: string;
  userId?: string;
  title?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatSendRequestPayload {
  query: string;
  conversationId?: string;
  limit?: number;
}

export interface ChatResponse {
  success: boolean;
  conversationId: string;
  answer: string;
  sources: ChatSource[];
}

export interface ConversationListResponse {
  success: boolean;
  conversations: Conversation[];
}

export interface ConversationDetailResponse {
  success: boolean;
  conversation: Conversation;
  messages: ChatMessage[];
}

export interface ConversationDeleteResponse {
  success: boolean;
  conversationId: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
}
