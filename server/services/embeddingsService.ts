import {
  findWithoutEmbeddings,
  updateEmbedding,
} from "../repositories/embeddingRepository";
import { generateDocumentEmbedding } from "../utils/embeddings";

export const generateKnowledgeEmbeddings = async () => {
  const chunks = await findWithoutEmbeddings();

  if (chunks.length === 0) {
    return {
      totalChunks: 0,
      processedChunks: 0,
    };
  }

  let processedChunks = 0;

  for (const chunk of chunks) {
    const embedding = await generateDocumentEmbedding(
      chunk.title,
      chunk.content,
    );

    await updateEmbedding(chunk._id.toString(), embedding);

    processedChunks += 1;

    console.info(`Generated embedding ${processedChunks}/${chunks.length}`);
  }

  return {
    totalChunks: chunks.length,
    processedChunks,
  };
};
