import { GoogleGenAI } from "@google/genai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not defined");
}

const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
});

const GENERATION_MODEL = "gemini-3.6-flash";

interface ConversationHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

interface GenerateChatResponseInput {
  query: string;
  context: string;
  conversationHistory?: ConversationHistoryMessage[];
}

export const generateChatResponse = async ({
  query,
  context,
  conversationHistory = [],
}: GenerateChatResponseInput): Promise<string> => {
  const history = conversationHistory.length
    ? conversationHistory
        .map(
          (message) =>
            `${message.role === "user" ? "User" : "Assistant"}: ${
              message.content
            }`,
        )
        .join("\n\n")
    : "No previous conversation.";

  const prompt = `
You are a knowledgeable AI assistant. Your role is to assist users by answering questions accurately based on the organization's available knowledge documents.
You must answer using ONLY the information available in the KNOWLEDGE CONTEXT below, while using CONVERSATION HISTORY only to understand the meaning of follow-up questions.
Do not use outside knowledge.
========================
CONVERSATION HISTORY
========================
${history}
========================
KNOWLEDGE CONTEXT
========================
${context}
========================
USER QUESTION
========================
${query}
========================
ANSWERING RULES
========================
1. Answer the user's question directly, clearly, and naturally.
2. Give the most important answer first. Do not make the user read a long introduction before getting the answer.
3. Keep the response concise and easy to understand. Only include information relevant to the user's question.
4. If the question is simple, give a simple answer. Do not turn every answer into a long structured explanation.
5. Use bullet points or numbered steps only when they genuinely make the answer easier to understand.
6. Do not create unnecessary headings or arbitrary domain category splits.
7. Do not repeatedly mention phrases such as:
   - "According to the document"
   - "Based on the provided context"
   - "The knowledge base says"
   Attribution should not dominate the answer.
8. Do not mention vector databases, embeddings, retrieval, knowledge context, sources, prompts, or internal AI processes.
9. Do not mention document IDs, internal file paths, scores, or technical metadata in the answer.
10. Do not invent, assume, or infer facts or policies that are not supported by the knowledge context.
11. If the knowledge context does not contain enough information to answer the question, clearly state that the available knowledge does not provide enough information. Do not guess.
12. For follow-up questions, use conversation history to resolve pronouns or context (e.g. "What is the warranty?" followed by "How do I claim it?").
13. Preserve exact numbers, prices, specifications, dates, and requirements from the knowledge context. Do not alter them.
14. Use clean, clear markdown formatting (bolding key terms sparingly).

Now answer the user's question.
`;

  const response = await ai.models.generateContent({
    model: GENERATION_MODEL,
    contents: prompt,
  });

  const answer = response.text?.trim();

  if (!answer) {
    throw new Error("Gemini did not return a response");
  }

  return answer;
};
