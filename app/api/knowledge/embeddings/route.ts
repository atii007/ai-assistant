import { generateKnowledgeEmbeddingsController } from "@/server/controllers/embeddingsController";

export async function POST() {
  return generateKnowledgeEmbeddingsController();
}
