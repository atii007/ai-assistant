import { searchSimilarKnowledge } from "../repositories/searchRepository";
import { generateQueryEmbedding } from "../utils/embeddings";

interface SearchKnowledgeInput {
  query: string;
  limit: number;
  workspaceId?: string;
}

const MIN_RELEVANCE_SCORE = 0.7;
const MAX_RELEVANT_RESULTS = 5;

export const searchKnowledge = async ({
  query,
  limit,
  workspaceId,
}: SearchKnowledgeInput) => {
  const queryEmbedding = await generateQueryEmbedding(query);

  const results = await searchSimilarKnowledge(
    queryEmbedding,
    limit,
    workspaceId,
  );

  const relevantResults = results.filter(
    (result) => result.score >= MIN_RELEVANCE_SCORE,
  );

  return relevantResults.slice(0, MAX_RELEVANT_RESULTS);
};
