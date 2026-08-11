import { searchKnowledge } from "@/server/services/searchService";
import { generateChatResponse } from "../utils/geminiGeneration";
import {
  createNewConversation,
  getConversation,
  getConversationHistory,
  saveConversationMessage,
  touchConversation,
} from "./conversationService";
import { getTemporaryUserId } from "../utils/tempUser";
import { getTemporaryWorkspaceId } from "../utils/tempWorkspace";
import type { ChatRequest } from "@/server/schemas/ai/chatRequestSchema";

const DEFAULT_SEARCH_LIMIT = 5;

const MAX_HISTORY_MESSAGES = 20;

const generateConversationTitle = (query: string): string => {
  const cleanQuery = query.trim().replace(/\s+/g, " ");
  if (cleanQuery.length <= 50) {
    return cleanQuery;
  }
  return `${cleanQuery.slice(0, 47)}...`;
};

export const chatService = async (request: ChatRequest) => {
  const {
    query,
    limit = DEFAULT_SEARCH_LIMIT,
    conversationId: requestedConversationId,
  } = request;

  const userId = getTemporaryUserId();
  const workspaceId = getTemporaryWorkspaceId();

  console.info("Starting AI chat service");
  console.info(`User query: ${query} (workspaceId: ${workspaceId})`);

  let conversationId = requestedConversationId;

  if (conversationId) {
    const conversation = await getConversation(conversationId, userId);

    if (!conversation) {
      throw new Error("Conversation not found");
    }

    await touchConversation(conversationId, userId);
  } else {
    const title = generateConversationTitle(query);
    const conversation = await createNewConversation(userId, title);

    conversationId = conversation.conversationId;

    console.info(`Created new conversation: ${conversationId} with title: "${title}"`);
  }

  const conversationHistory = await getConversationHistory(
    conversationId,
    MAX_HISTORY_MESSAGES,
  );

  console.info(`Retrieved ${conversationHistory.length} previous messages`);

  await saveConversationMessage({
    conversationId,
    role: "user",
    content: query,
  });

  /*
   * Retrieve relevant knowledge scoped by workspace.
   */
  const knowledgeChunks = await searchKnowledge({
    workspaceId,
    query,
    limit,
  });

  console.info(`Retrieved ${knowledgeChunks.length} knowledge chunks for workspace ${workspaceId}`);

  if (knowledgeChunks.length === 0) {
    const answer =
      "I could not find enough relevant information in the available knowledge base to answer this question.";

    await saveConversationMessage({
      conversationId,
      role: "assistant",
      content: answer,
    });

    return {
      conversationId,
      answer,
      sources: [],
    };
  }

  /*
   * Build knowledge context.
   */
  const context = knowledgeChunks
    .map((chunk, index) => {
      return `
SOURCE ${index + 1}

Document: ${chunk.documentId}
Source Type: ${chunk.sourceType}
Title: ${chunk.title}
Section: ${chunk.section}
${chunk.subsection ? `Subsection: ${chunk.subsection}` : ""}

Content:
${chunk.content}
`;
    })
    .join("\n------------------------------\n");

  /*
   * Generate grounded answer.
   */
  const answer = await generateChatResponse({
    query,
    context,
    conversationHistory: conversationHistory.map((message) => ({
      role: message.role,
      content: message.content,
    })),
  });

  /*
   * Save AI response.
   */
  await saveConversationMessage({
    conversationId,
    role: "assistant",
    content: answer,
  });

  console.info("AI response generated successfully");

  return {
    conversationId,

    answer,

    sources: knowledgeChunks.map((chunk) => ({
      documentId: chunk.documentId,
      sourceType: chunk.sourceType,
      title: chunk.title,
      section: chunk.section,

      ...(chunk.subsection
        ? {
            subsection: chunk.subsection,
          }
        : {}),

      content: chunk.content,
      score: chunk.score,
    })),
  };
};
