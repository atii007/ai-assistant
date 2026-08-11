import { listKnowledgeDocumentsController } from "@/server/controllers/knowledgeDocumentController";

export async function GET() {
  return listKnowledgeDocumentsController();
}
