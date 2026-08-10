import KnowledgeChunk from "../models/KnowledgeChunk";
import type { IKnowledgeChunk } from "../models/KnowledgeChunk";

export const findWithoutEmbeddings = async (): Promise<IKnowledgeChunk[]> => {
  return KnowledgeChunk.find({
    $or: [
      {
        embedding: {
          $exists: false,
        },
      },
      {
        embedding: {
          $size: 0,
        },
      },
    ],
  }).sort({
    chunkIndex: 1,
  });
};

export const updateEmbedding = async (
  chunkId: string,
  embedding: number[],
): Promise<void> => {
  await KnowledgeChunk.updateOne(
    {
      _id: chunkId,
    },
    {
      $set: {
        embedding,
      },
    },
  );
};
