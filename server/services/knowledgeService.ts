import { parseKnowledgeDocument } from "../utils/knowledgeParser";
import { parseKnowledgePdf } from "../utils/knowledgePdfParser";
import { getTemporaryWorkspaceId } from "../utils/tempWorkspace";
import {
  createMany,
  deleteKnowledgeChunksByDocumentIdAndWorkspaceId,
} from "../repositories/knowledgeRepository";
import {
  createKnowledgeDocument,
  deleteKnowledgeDocumentByDocumentIdAndWorkspaceId,
} from "../repositories/knowledgeDocumentRepository";

export const ingestKnowledgeDocuments = async () => {
  const workspaceId = getTemporaryWorkspaceId();

  const hrmsChunks = await parseKnowledgeDocument();
  const handbookChunks = await parseKnowledgePdf();

  if (hrmsChunks.length === 0) {
    throw new Error("HRMS knowledge document did not produce any chunks");
  }

  if (handbookChunks.length === 0) {
    throw new Error("Employee handbook did not produce any chunks");
  }

  const hrmsDocId = "hrms-knowledge-base";
  const handbookDocId = "employee-handbook";

  // Clean existing chunks for this workspace
  await deleteKnowledgeChunksByDocumentIdAndWorkspaceId(hrmsDocId, workspaceId);
  await deleteKnowledgeChunksByDocumentIdAndWorkspaceId(handbookDocId, workspaceId);
  await deleteKnowledgeDocumentByDocumentIdAndWorkspaceId(hrmsDocId, workspaceId);
  await deleteKnowledgeDocumentByDocumentIdAndWorkspaceId(handbookDocId, workspaceId);

  // Add workspaceId to parsed chunks
  const hrmsChunksWithWorkspace = hrmsChunks.map((c) => ({
    ...c,
    workspaceId,
  }));

  const handbookChunksWithWorkspace = handbookChunks.map((c) => ({
    ...c,
    workspaceId,
  }));

  // Create KnowledgeDocuments
  await createKnowledgeDocument({
    documentId: hrmsDocId,
    workspaceId,
    fileName: "HRMS-AI-KNOWLEDGE-BASE.md",
    originalFileName: "HRMS-AI-KNOWLEDGE-BASE.md",
    fileType: "markdown",
    mimeType: "text/markdown",
    fileSize: 1024,
    sourceType: "hrms_documentation",
    title: "HRMS Knowledge Base",
    status: "ready",
    chunkCount: hrmsChunks.length,
    embeddingStatus: "completed",
  });

  await createKnowledgeDocument({
    documentId: handbookDocId,
    workspaceId,
    fileName: "Employee_Handbook.pdf",
    originalFileName: "Employee_Handbook.pdf",
    fileType: "pdf",
    mimeType: "application/pdf",
    fileSize: 2048,
    sourceType: "employee_handbook",
    title: "Employee Handbook",
    status: "ready",
    chunkCount: handbookChunks.length,
    embeddingStatus: "completed",
  });

  /*
   * Save both knowledge sources.
   */
  const savedHrmsChunks = await createMany(hrmsChunksWithWorkspace);
  const savedHandbookChunks = await createMany(handbookChunksWithWorkspace);
  const totalChunks = savedHrmsChunks.length + savedHandbookChunks.length;

  console.info(
    `Knowledge ingestion completed. HRMS: ${savedHrmsChunks.length} chunks, Handbook: ${savedHandbookChunks.length} chunks, Total: ${totalChunks} chunks for workspace ${workspaceId}.`,
  );

  return {
    documents: [
      {
        documentId: hrmsDocId,
        sourceType: "hrms_documentation",
        totalChunks: savedHrmsChunks.length,
      },
      {
        documentId: handbookDocId,
        sourceType: "employee_handbook",
        totalChunks: savedHandbookChunks.length,
      },
    ],
    totalChunks,
  };
};
