import { GoogleGenAI } from "@google/genai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not defined");
}

const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
});

const EMBEDDING_MODEL = "gemini-embedding-2";
const EMBEDDING_DIMENSIONS = 768;

export const generateDocumentEmbedding = async (
  title: string,
  content: string,
): Promise<number[]> => {
  const response = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: `title: ${title} | text: ${content}`,
    config: {
      outputDimensionality: EMBEDDING_DIMENSIONS,
    },
  });

  const embedding = response.embeddings?.[0]?.values;

  if (!embedding) {
    throw new Error("Gemini did not return an embedding");
  }

  return embedding;
};

export const generateQueryEmbedding = async (
  query: string,
): Promise<number[]> => {
  const response = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: `task: search result | query: ${query}`,
    config: {
      outputDimensionality: EMBEDDING_DIMENSIONS,
    },
  });

  const embedding = response.embeddings?.[0]?.values;

  if (!embedding) {
    throw new Error("Gemini did not return an embedding");
  }

  return embedding;
};
