import { uploadKnowledgeDocumentController } from "@/server/controllers/knowledgeDocumentController";

export async function POST(request: Request) {
  return uploadKnowledgeDocumentController(request);
}
