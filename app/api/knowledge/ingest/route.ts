import { ingestKnowledgeController } from "@/server/controllers/knowledgeController";

export async function POST() {
  return ingestKnowledgeController();
}
