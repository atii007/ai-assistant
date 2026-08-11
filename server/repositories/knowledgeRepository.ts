import KnowledgeChunk, { IKnowledgeChunk } from "../models/KnowledgeChunk";

export const deleteKnowledgeChunksByDocumentIdAndWorkspaceId = async (
  documentId: string,
  workspaceId: string,
): Promise<void> => {
  await KnowledgeChunk.deleteMany({
    documentId,
    workspaceId,
  });
};

export const findKnowledgeChunksByDocumentIdAndWorkspaceId = async (
  documentId: string,
  workspaceId: string,
): Promise<IKnowledgeChunk[]> => {
  return await KnowledgeChunk.find({ documentId, workspaceId }).sort({
    chunkIndex: 1,
  });
};

export const deleteByDocumentId = async (documentId: string): Promise<void> => {
  await KnowledgeChunk.deleteMany({
    documentId,
  });
};

export const createMany = async (
  chunks: Array<Partial<IKnowledgeChunk>>,
): Promise<IKnowledgeChunk[]> => {
  const docs = await KnowledgeChunk.insertMany(chunks);
  return docs as unknown as IKnowledgeChunk[];
};

export const searchKnowledgeChunks = async (
  embedding: number[],
  limit: number,
  workspaceId?: string,
): Promise<IKnowledgeChunk[]> => {
  const results = await KnowledgeChunk.aggregate([
    {
      $vectorSearch: {
        index: "knowledge_vector_index",
        path: "embedding",
        queryVector: embedding,
        numCandidates: Math.max(limit * 10, 50),
        limit,
        ...(workspaceId ? { filter: { workspaceId: { $eq: workspaceId } } } : {}),
      },
    },
    {
      $addFields: {
        score: {
          $meta: "vectorSearchScore",
        },
      },
    },
    {
      $project: {
        _id: 1,
        documentId: 1,
        workspaceId: 1,
        sourceType: 1,
        title: 1,
        content: 1,
        section: 1,
        subsection: 1,
        chunkIndex: 1,
        score: 1,
      },
    },
  ]);

  return results as IKnowledgeChunk[];
};
