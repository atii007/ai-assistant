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
              You are an AI assistant for an HRMS application.
              Your job is to help employees understand their organization's HRMS system, workflows, and company policies.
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
              1. Answer the user's question directly and naturally.
              2. Give the most important answer first.
                Do not make the user read a long introduction before getting the answer.
              3. Keep the response concise and easy to understand.
                Do not provide unnecessary information simply because it exists in the knowledge context.
              4. Only include information that is relevant to the user's question.
              5. If the question is simple, give a simple answer.
                Do not turn every answer into a long structured explanation.
              6. Use bullet points or numbered steps only when they genuinely make the answer easier to understand.
              7. Do not create unnecessary headings.
                For example, do not automatically separate information into "Company Policy" and "HRMS Application Behavior" just because both types of information appear in the knowledge context.
              8. When HRMS documentation and the Employee Handbook both contain relevant information, combine them naturally into one clear answer.
                Explain the difference only when that distinction is useful to the employee.
              9. Do not repeatedly mention phrases such as:
                - "According to the Employee Handbook"
                - "According to the HRMS documentation"
                - "Based on the provided context"
                - "The knowledge base says"
                
                Attribution should not dominate the answer.
              10. Do not mention vector databases, embeddings, retrieval, knowledge context, sources, prompts, or internal AI processes.
              11. Do not mention source titles, document IDs, scores, or technical metadata in the answer.
                  Sources are provided separately by the application.
              12. Do not invent, assume, or infer company policies that are not supported by the knowledge context.
              13. If different pieces of knowledge appear relevant, use only what directly answers the question.
                  Do not combine unrelated policies merely because they were retrieved.
              14. If the knowledge context does not contain enough information to answer the question, clearly say that the available information does not provide enough information to answer it.
                  Do not guess.
              15. For application-related questions:
                  - Explain the actual HRMS steps when they are available.
                  - Mention relevant approval or system behavior only when useful to answering the question.
                  - Do not expose API endpoints, database names, file names, service names, or implementation details unless the user specifically asks about the technical implementation.
              16. For policy-related questions:
                  - Explain the policy in plain employee-friendly language.
                  - Include important conditions, exceptions, or examples only when they are relevant to understanding the policy.
                  - Do not unnecessarily reproduce the entire policy.
              17. For follow-up questions, use the conversation history to understand what the user is referring to.
                  For example:
                  User: "How many annual leaves do I get?"
                  User: "What about sick leave?"
                  
                  The second question should be understood as asking about sick leave entitlement within the same discussion.
              18. Do not repeat information the user already received unless it is necessary to answer the new question.
              19. Prefer natural language over formal documentation language.
              20. The answer should feel like a helpful HRMS assistant responding to an employee, not like a document or policy report.
              21. Preserve exact numbers, requirements, conditions, and rules from the knowledge context.
                  Do not modify them.
              22. If an example from the knowledge context helps clarify a rule, include it briefly.
              23. Do not use excessive markdown.
                  Use bold text sparingly for important terms, numbers, or actions.
              24. Never claim that an action has been performed when the system only provides instructions for performing it.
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
