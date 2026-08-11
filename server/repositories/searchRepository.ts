import KnowledgeChunk from "../models/KnowledgeChunk";

export interface SearchResult {
  _id: string;
  documentId: string;
  sourceType: string;
  title: string;
  content: string;
  section: string;
  subsection?: string;
  chunkIndex: number;
  score: number;
}

export const searchSimilarKnowledge = async (
  queryEmbedding: number[],
  limit: number,
  workspaceId?: string,
): Promise<SearchResult[]> => {
  const results = await KnowledgeChunk.aggregate([
    {
      $vectorSearch: {
        index: "knowledge_vector_index",
        path: "embedding",
        queryVector: queryEmbedding,
        numCandidates: Math.max(limit * 10, 50),
        limit,
        ...(workspaceId ? { filter: { workspaceId: { $eq: workspaceId } } } : {}),
      },
    },
    {
      $project: {
        _id: 1,
        documentId: 1,
        sourceType: 1,
        title: 1,
        content: 1,
        section: 1,
        subsection: 1,
        chunkIndex: 1,
        score: {
          $meta: "vectorSearchScore",
        },
      },
    },
  ]);

  return results.map((result) => ({
    _id: result._id.toString(),
    documentId: result.documentId,
    sourceType: result.sourceType,
    title: result.title,
    content: result.content,
    section: result.section,
    subsection: result.subsection,
    chunkIndex: result.chunkIndex,
    score: result.score,
  }));
};
