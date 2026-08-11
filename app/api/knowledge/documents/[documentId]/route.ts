import {
  getKnowledgeDocumentController,
  deleteKnowledgeDocumentController,
} from "@/server/controllers/knowledgeDocumentController";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ documentId: string }> },
) {
  const { documentId } = await params;
  return getKnowledgeDocumentController(documentId);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ documentId: string }> },
) {
  const { documentId } = await params;
  return deleteKnowledgeDocumentController(documentId);
}
